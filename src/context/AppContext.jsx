import React, { createContext, useContext, useReducer, useEffect } from 'react'

const AppContext = createContext()

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  users: [],
  posts: [],
  currentPage: 1,
  itemsPerPage: 10,
  searchTerm: '',
  selectedItems: [],
}

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    
    case 'SET_USER':
      return { 
        ...state, 
        user: action.payload, 
        isAuthenticated: !!action.payload 
      }
    
    case 'LOGOUT':
      return { 
        ...state, 
        user: null, 
        isAuthenticated: false 
      }
    
    case 'SET_USERS':
      return { ...state, users: action.payload }
    
    case 'SET_POSTS':
      return { ...state, posts: action.payload }
    
    case 'ADD_USER':
      return { 
        ...state, 
        users: [...state.users, action.payload] 
      }
    
    case 'UPDATE_USER':
      return {
        ...state,
        users: state.users.map(user => 
          user.id === action.payload.id ? action.payload : user
        )
      }
    
    case 'DELETE_USER':
      return {
        ...state,
        users: state.users.filter(user => user.id !== action.payload)
      }
    
    case 'ADD_POST':
      return { 
        ...state, 
        posts: [...state.posts, action.payload] 
      }
    
    case 'UPDATE_POST':
      return {
        ...state,
        posts: state.posts.map(post => 
          post.id === action.payload.id ? action.payload : post
        )
      }
    
    case 'DELETE_POST':
      return {
        ...state,
        posts: state.posts.filter(post => post.id !== action.payload)
      }
    
    case 'SET_CURRENT_PAGE':
      return { ...state, currentPage: action.payload }
    
    case 'SET_SEARCH_TERM':
      return { ...state, searchTerm: action.payload, currentPage: 1 }
    
    case 'SET_SELECTED_ITEMS':
      return { ...state, selectedItems: action.payload }
    
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  // Check for existing authentication on app load
  useEffect(() => {
    const token = localStorage.getItem('authToken')
    const userData = localStorage.getItem('userData')
    
    if (token && userData) {
      try {
        const user = JSON.parse(userData)
        dispatch({ type: 'SET_USER', payload: user })
      } catch (error) {
        console.error('Error parsing user data:', error)
        localStorage.removeItem('authToken')
        localStorage.removeItem('userData')
      }
    }
  }, [])

  const login = (userData) => {
    const token = 'mock-jwt-token-' + Date.now()
    localStorage.setItem('authToken', token)
    localStorage.setItem('userData', JSON.stringify(userData))
    dispatch({ type: 'SET_USER', payload: userData })
  }

  const logout = () => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('userData')
    dispatch({ type: 'LOGOUT' })
  }

  const value = {
    ...state,
    dispatch,
    login,
    logout,
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}