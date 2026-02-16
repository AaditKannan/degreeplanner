import { createContext, useContext, useReducer, useEffect } from 'react';
import { loadState, saveState } from '../utils/storage';
import { createDefaultRequirements } from '../data/defaultRequirements';
import { createSeedCourses, createSeedSemesters } from '../data/seedCourses';

const AppContext = createContext(null);

function buildInitialState() {
  const courses = {};
  const seedCourses = createSeedCourses();
  seedCourses.forEach(c => { courses[c.id] = c; });

  const semesters = {};
  const seedSemesters = createSeedSemesters();
  seedSemesters.forEach(s => { semesters[s.id] = s; });

  // Link courses to their semesters
  Object.values(courses).forEach(course => {
    if (course.semester) {
      const sem = Object.values(semesters).find(s => s.name === course.semester);
      if (sem) {
        sem.courseIds.push(course.id);
      }
    }
  });

  // Link courses to requirement buckets
  const requirementBuckets = createDefaultRequirements();
  Object.values(courses).forEach(course => {
    course.category.forEach(cat => {
      if (requirementBuckets[cat]) {
        requirementBuckets[cat].linkedCourseIds.push(course.id);
      }
    });
  });

  const currentSemester = Object.values(semesters).find(s => s.isCurrent);

  return {
    courses,
    semesters,
    requirementBuckets,
    currentSemesterId: currentSemester?.id || null,
    settings: {
      darkMode: true,
      activePage: 'dashboard',
      sidebarCollapsed: false,
    },
  };
}

function appReducer(state, action) {
  switch (action.type) {
    case 'ADD_COURSE': {
      const course = action.payload;
      const newState = {
        ...state,
        courses: { ...state.courses, [course.id]: course },
      };
      // Add to semester
      if (course.semester) {
        const sem = Object.values(newState.semesters).find(s => s.name === course.semester);
        if (sem) {
          newState.semesters = {
            ...newState.semesters,
            [sem.id]: { ...sem, courseIds: [...sem.courseIds, course.id] },
          };
        }
      }
      // Auto-assign to matching requirement buckets
      course.category.forEach(cat => {
        if (newState.requirementBuckets[cat]) {
          newState.requirementBuckets = {
            ...newState.requirementBuckets,
            [cat]: {
              ...newState.requirementBuckets[cat],
              linkedCourseIds: [...newState.requirementBuckets[cat].linkedCourseIds, course.id],
            },
          };
        }
      });
      return newState;
    }

    case 'UPDATE_COURSE': {
      const { id, updates } = action.payload;
      const oldCourse = state.courses[id];
      if (!oldCourse) return state;
      const newCourse = { ...oldCourse, ...updates };
      let newState = {
        ...state,
        courses: { ...state.courses, [id]: newCourse },
      };

      // Handle semester change
      if (oldCourse.semester !== newCourse.semester) {
        const newSemesters = { ...newState.semesters };
        // Remove from old semester
        if (oldCourse.semester) {
          const oldSem = Object.values(newSemesters).find(s => s.name === oldCourse.semester);
          if (oldSem) {
            newSemesters[oldSem.id] = {
              ...oldSem,
              courseIds: oldSem.courseIds.filter(cid => cid !== id),
            };
          }
        }
        // Add to new semester
        if (newCourse.semester) {
          const newSem = Object.values(newSemesters).find(s => s.name === newCourse.semester);
          if (newSem) {
            newSemesters[newSem.id] = {
              ...newSem,
              courseIds: [...newSem.courseIds, id],
            };
          }
        }
        newState.semesters = newSemesters;
      }

      // Handle category change
      if (JSON.stringify(oldCourse.category) !== JSON.stringify(newCourse.category)) {
        const newBuckets = { ...newState.requirementBuckets };
        oldCourse.category.forEach(cat => {
          if (newBuckets[cat]) {
            newBuckets[cat] = {
              ...newBuckets[cat],
              linkedCourseIds: newBuckets[cat].linkedCourseIds.filter(cid => cid !== id),
            };
          }
        });
        newCourse.category.forEach(cat => {
          if (newBuckets[cat]) {
            newBuckets[cat] = {
              ...newBuckets[cat],
              linkedCourseIds: [...newBuckets[cat].linkedCourseIds, id],
            };
          }
        });
        newState.requirementBuckets = newBuckets;
      }
      return newState;
    }

    case 'DELETE_COURSE': {
      const id = action.payload;
      const course = state.courses[id];
      if (!course) return state;

      const { [id]: _, ...remainingCourses } = state.courses;
      let newState = { ...state, courses: remainingCourses };

      // Remove from semester
      if (course.semester) {
        const sem = Object.values(newState.semesters).find(s => s.name === course.semester);
        if (sem) {
          newState.semesters = {
            ...newState.semesters,
            [sem.id]: { ...sem, courseIds: sem.courseIds.filter(cid => cid !== id) },
          };
        }
      }

      // Remove from requirement buckets
      const newBuckets = { ...newState.requirementBuckets };
      course.category.forEach(cat => {
        if (newBuckets[cat]) {
          newBuckets[cat] = {
            ...newBuckets[cat],
            linkedCourseIds: newBuckets[cat].linkedCourseIds.filter(cid => cid !== id),
          };
        }
      });
      newState.requirementBuckets = newBuckets;
      return newState;
    }

    case 'ADD_SEMESTER': {
      const semester = action.payload;
      return {
        ...state,
        semesters: { ...state.semesters, [semester.id]: semester },
      };
    }

    case 'SET_CURRENT_SEMESTER': {
      const newSemesters = {};
      Object.values(state.semesters).forEach(s => {
        newSemesters[s.id] = { ...s, isCurrent: s.id === action.payload };
      });
      return {
        ...state,
        semesters: newSemesters,
        currentSemesterId: action.payload,
      };
    }

    case 'ASSIGN_COURSE_TO_BUCKET': {
      const { bucketId, courseId } = action.payload;
      const bucket = state.requirementBuckets[bucketId];
      if (!bucket || bucket.linkedCourseIds.includes(courseId)) return state;
      return {
        ...state,
        requirementBuckets: {
          ...state.requirementBuckets,
          [bucketId]: {
            ...bucket,
            linkedCourseIds: [...bucket.linkedCourseIds, courseId],
          },
        },
      };
    }

    case 'UNASSIGN_COURSE_FROM_BUCKET': {
      const { bucketId, courseId } = action.payload;
      const bucket = state.requirementBuckets[bucketId];
      if (!bucket) return state;
      return {
        ...state,
        requirementBuckets: {
          ...state.requirementBuckets,
          [bucketId]: {
            ...bucket,
            linkedCourseIds: bucket.linkedCourseIds.filter(id => id !== courseId),
          },
        },
      };
    }

    case 'SET_PAGE':
      return { ...state, settings: { ...state.settings, activePage: action.payload } };

    case 'TOGGLE_SIDEBAR':
      return { ...state, settings: { ...state.settings, sidebarCollapsed: !state.settings.sidebarCollapsed } };

    case 'TOGGLE_DARK_MODE': {
      const newDarkMode = !state.settings.darkMode;
      document.documentElement.className = newDarkMode ? 'dark' : 'light';
      return { ...state, settings: { ...state.settings, darkMode: newDarkMode } };
    }

    case 'IMPORT_DATA':
      return action.payload;

    case 'RESET_DATA':
      return buildInitialState();

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const saved = loadState();
  const initial = saved || buildInitialState();

  const [state, dispatch] = useReducer(appReducer, initial);

  // Persist on every change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync dark mode class on mount
  useEffect(() => {
    document.documentElement.className = state.settings.darkMode ? 'dark' : 'light';
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
