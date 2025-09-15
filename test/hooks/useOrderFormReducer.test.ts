import { renderHook, act } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { useOrderFormReducer } from '../../hooks/useOrderFormReducer'

describe('useOrderFormReducer', () => {
  it('should initialize with default state', () => {
    const { result } = renderHook(() => useOrderFormReducer())

    expect(result.current.state.status).toBe('idle')
    expect(result.current.state.data).toEqual({
      price: '',
      amount: '',
      total: '',
      stopPrice: '',
      type: 'market'
    })
    expect(result.current.state.error).toBeNull()
    expect(result.current.state.submitCount).toBe(0)
  })

  it('should update field values', () => {
    const { result } = renderHook(() => useOrderFormReducer())

    act(() => {
      result.current.actions.setField('amount', '0.5')
    })

    expect(result.current.state.data.amount).toBe('0.5')
    expect(result.current.state.error).toBeNull()
  })

  it('should update order type', () => {
    const { result } = renderHook(() => useOrderFormReducer())

    act(() => {
      result.current.actions.setOrderType('limit')
    })

    expect(result.current.state.data.type).toBe('limit')
  })

  it('should handle form submission flow', () => {
    const { result } = renderHook(() => useOrderFormReducer())

    // Initially idle
    expect(result.current.computed.isSubmitting).toBe(false)
    expect(result.current.computed.canSubmit).toBe(false)

    // Add amount to enable submit
    act(() => {
      result.current.actions.setField('amount', '1.0')
    })

    expect(result.current.computed.canSubmit).toBe(true)

    // Start submission
    act(() => {
      result.current.actions.startSubmit()
    })

    expect(result.current.state.status).toBe('submitting')
    expect(result.current.computed.isSubmitting).toBe(true)
    expect(result.current.state.submitCount).toBe(1)

    // Complete successfully
    act(() => {
      result.current.actions.submitSuccess()
    })

    expect(result.current.state.status).toBe('success')
    expect(result.current.computed.isSuccess).toBe(true)
    expect(result.current.state.data).toEqual({
      price: '',
      amount: '',
      total: '',
      stopPrice: '',
      type: 'market'
    })
  })

  it('should handle submission errors', () => {
    const { result } = renderHook(() => useOrderFormReducer())

    act(() => {
      result.current.actions.setField('amount', '1.0')
    })

    act(() => {
      result.current.actions.startSubmit()
    })

    act(() => {
      result.current.actions.submitError('Insufficient balance')
    })

    expect(result.current.state.status).toBe('error')
    expect(result.current.computed.hasError).toBe(true)
    expect(result.current.state.error).toBe('Insufficient balance')
  })

  it('should reset form state', () => {
    const { result } = renderHook(() => useOrderFormReducer())

    // Set some values
    act(() => {
      result.current.actions.setField('amount', '1.0')
      result.current.actions.setField('price', '50000')
      result.current.actions.setOrderType('limit')
      result.current.actions.submitError('Some error')
    })

    // Reset
    act(() => {
      result.current.actions.reset()
    })

    expect(result.current.state.status).toBe('idle')
    expect(result.current.state.data).toEqual({
      price: '',
      amount: '',
      total: '',
      stopPrice: '',
      type: 'market'
    })
    expect(result.current.state.error).toBeNull()
    expect(result.current.state.submitCount).toBe(0)
  })

  it('should clear error when field is updated', () => {
    const { result } = renderHook(() => useOrderFormReducer())

    // Set error
    act(() => {
      result.current.actions.submitError('Some error')
    })

    expect(result.current.state.error).toBe('Some error')

    // Update field should clear error
    act(() => {
      result.current.actions.setField('amount', '1.0')
    })

    expect(result.current.state.error).toBeNull()
  })

  it('should compute canSubmit correctly', () => {
    const { result } = renderHook(() => useOrderFormReducer())

    // Empty amount - cannot submit
    expect(result.current.computed.canSubmit).toBe(false)

    // With amount - can submit
    act(() => {
      result.current.actions.setField('amount', '1.0')
    })

    expect(result.current.computed.canSubmit).toBe(true)

    // During submission - cannot submit
    act(() => {
      result.current.actions.startSubmit()
    })

    expect(result.current.computed.canSubmit).toBe(false)

    // With whitespace amount - cannot submit
    act(() => {
      result.current.actions.reset()
      result.current.actions.setField('amount', '  ')
    })

    expect(result.current.computed.canSubmit).toBe(false)
  })

  it('should handle state machine transitions correctly', () => {
    const { result } = renderHook(() => useOrderFormReducer())

    // idle → submitting → success
    act(() => {
      result.current.actions.setField('amount', '1.0')
    })

    expect(result.current.state.status).toBe('idle')

    act(() => {
      result.current.actions.startSubmit()
    })

    expect(result.current.state.status).toBe('submitting')

    act(() => {
      result.current.actions.submitSuccess()
    })

    expect(result.current.state.status).toBe('success')

    // idle → submitting → error
    act(() => {
      result.current.actions.setField('amount', '2.0')
      result.current.actions.startSubmit()
    })

    expect(result.current.state.status).toBe('submitting')

    act(() => {
      result.current.actions.submitError('Network error')
    })

    expect(result.current.state.status).toBe('error')
  })
})