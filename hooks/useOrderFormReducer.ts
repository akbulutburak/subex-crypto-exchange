import { useReducer, useCallback } from 'react'

// Order form state machine types
interface OrderFormState {
  status: 'idle' | 'submitting' | 'success' | 'error'
  data: {
    price: string
    amount: string
    total: string
    stopPrice: string
    type: 'market' | 'limit' | 'stop'
  }
  error: string | null
  submitCount: number
}

type OrderFormAction = 
  | { type: 'SET_FIELD'; field: keyof OrderFormState['data']; value: string }
  | { type: 'START_SUBMIT' }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; error: string }
  | { type: 'RESET' }
  | { type: 'SET_TYPE'; orderType: 'market' | 'limit' | 'stop' }

const initialState: OrderFormState = {
  status: 'idle',
  data: {
    price: '',
    amount: '',
    total: '',
    stopPrice: '',
    type: 'market'
  },
  error: null,
  submitCount: 0
}

function orderFormReducer(state: OrderFormState, action: OrderFormAction): OrderFormState {
  switch (action.type) {
    case 'SET_FIELD':
      return {
        ...state,
        data: {
          ...state.data,
          [action.field]: action.value
        },
        error: null // Clear error on field change
      }

    case 'SET_TYPE':
      return {
        ...state,
        data: {
          ...state.data,
          type: action.orderType,
          // Reset price for market orders
          price: action.orderType === 'market' ? '' : state.data.price
        },
        error: null
      }

    case 'START_SUBMIT':
      return {
        ...state,
        status: 'submitting',
        error: null,
        submitCount: state.submitCount + 1
      }

    case 'SUBMIT_SUCCESS':
      return {
        ...state,
        status: 'success',
        data: initialState.data, // Reset form on success
        error: null
      }

    case 'SUBMIT_ERROR':
      return {
        ...state,
        status: 'error',
        error: action.error
      }

    case 'RESET':
      return initialState

    default:
      return state
  }
}

export function useOrderFormReducer() {
  const [state, dispatch] = useReducer(orderFormReducer, initialState)

  const setField = useCallback((field: keyof OrderFormState['data'], value: string) => {
    dispatch({ type: 'SET_FIELD', field, value })
  }, [])

  const setOrderType = useCallback((orderType: 'market' | 'limit' | 'stop') => {
    dispatch({ type: 'SET_TYPE', orderType })
  }, [])

  const startSubmit = useCallback(() => {
    dispatch({ type: 'START_SUBMIT' })
  }, [])

  const submitSuccess = useCallback(() => {
    dispatch({ type: 'SUBMIT_SUCCESS' })
  }, [])

  const submitError = useCallback((error: string) => {
    dispatch({ type: 'SUBMIT_ERROR', error })
  }, [])

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' })
  }, [])

  // Computed values
  const isSubmitting = state.status === 'submitting'
  const hasError = state.status === 'error'
  const isSuccess = state.status === 'success'
  const canSubmit = state.status === 'idle' && state.data.amount.trim() !== ''

  return {
    state,
    actions: {
      setField,
      setOrderType,
      startSubmit,
      submitSuccess,
      submitError,
      reset
    },
    computed: {
      isSubmitting,
      hasError,
      isSuccess,
      canSubmit
    }
  }
}