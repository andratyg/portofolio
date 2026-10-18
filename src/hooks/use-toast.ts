"use client"

// Inspired by react-hot-toast library
import * as React from "react"
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  Loader2,
} from "lucide-react"

import type {
  ToastActionElement,
  ToastProps,
} from "@/components/ui/toast"

const TOAST_LIMIT = 1
const TOAST_REMOVE_DELAY = 1000000

// ---------------------------------------------------------------------------
// Enhanced variant types and maps
// ---------------------------------------------------------------------------

export type ToastVariant = "success" | "error" | "info" | "warning" | "loading"

/** Colour classes applied to the toast root when a variant is used. */
export const VARIANT_CLASSES: Record<ToastVariant, string> = {
  success: "bg-emerald-500 text-white border-emerald-600",
  error: "bg-red-500 text-white border-red-600",
  warning: "bg-amber-500 text-black border-amber-600",
  info: "bg-blue-500 text-white border-blue-600",
  loading: "bg-gray-600 text-white border-gray-700",
}

/** Lucide icon components mapped to each variant. */
export const VARIANT_ICONS: Record<ToastVariant, React.ElementType> = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
  loading: Loader2,
}

/**
 * Returns a pre-built React element for the given variant icon.
 * The `loading` variant automatically applies a spin animation class.
 */
export function getVariantIcon(variant: ToastVariant): React.ReactElement {
  const Icon = VARIANT_ICONS[variant]
  return React.createElement(Icon, {
    className: `h-5 w-5 shrink-0${variant === "loading" ? " animate-spin" : ""}`,
    "aria-hidden": true,
  })
}

// ---------------------------------------------------------------------------
// Core ToasterToast type (extended with new fields)
// ---------------------------------------------------------------------------

export type ToasterToast = ToastProps & {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: ToastActionElement
  // --- NEW fields ---
  /** Enhanced semantic variant — distinct from ShadCN's structural `variant` prop. */
  toastVariant?: ToastVariant
  icon?: React.ReactNode
  toastAction?: {
    label: string
    onClick: () => void
  }
  position?: "top-right" | "top-center" | "bottom-right" | "bottom-center"
  duration?: number
}

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST",
} as const

let count = 0

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}

type ActionType = typeof actionTypes

type Action =
  | {
      type: ActionType["ADD_TOAST"]
      toast: ToasterToast
    }
  | {
      type: ActionType["UPDATE_TOAST"]
      toast: Partial<ToasterToast>
    }
  | {
      type: ActionType["DISMISS_TOAST"]
      toastId?: ToasterToast["id"]
    }
  | {
      type: ActionType["REMOVE_TOAST"]
      toastId?: ToasterToast["id"]
    }

interface State {
  toasts: ToasterToast[]
}

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>()

const addToRemoveQueue = (toastId: string, delay = TOAST_REMOVE_DELAY) => {
  if (toastTimeouts.has(toastId)) {
    return
  }

  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId)
    dispatch({
      type: "REMOVE_TOAST",
      toastId: toastId,
    })
  }, delay)

  toastTimeouts.set(toastId, timeout)
}

export const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      }

    case "UPDATE_TOAST":
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t
        ),
      }

    case "DISMISS_TOAST": {
      const { toastId } = action

      if (toastId) {
        addToRemoveQueue(toastId)
      } else {
        state.toasts.forEach((toast) => {
          addToRemoveQueue(toast.id)
        })
      }

      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === toastId || toastId === undefined
            ? {
                ...t,
                open: false,
              }
            : t
        ),
      }
    }
    case "REMOVE_TOAST":
      if (action.toastId === undefined) {
        return {
          ...state,
          toasts: [],
        }
      }
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      }
  }
}

const listeners: Array<(state: State) => void> = []

let memoryState: State = { toasts: [] }

function dispatch(action: Action) {
  memoryState = reducer(memoryState, action)
  listeners.forEach((listener) => {
    listener(memoryState)
  })
}

type Toast = Omit<ToasterToast, "id">

function toast({ ...props }: Toast) {
  const id = genId()

  const update = (props: ToasterToast) =>
    dispatch({
      type: "UPDATE_TOAST",
      toast: { ...props, id },
    })
  const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id })

  // Build the toast entry, enriching with variant defaults when applicable
  const toastEntry: ToasterToast = {
    ...props,
    id,
    open: true,
    onOpenChange: (open) => {
      if (!open) dismiss()
    },
  }

  // Apply variant-derived icon if no custom icon was supplied
  if (props.toastVariant && !props.icon) {
    toastEntry.icon = getVariantIcon(props.toastVariant)
  }

  // Apply variant-derived className if no className override was supplied
  if (props.toastVariant && !props.className) {
    toastEntry.className = VARIANT_CLASSES[props.toastVariant]
  }

  dispatch({
    type: "ADD_TOAST",
    toast: toastEntry,
  })

  // Handle auto-dismiss via the `duration` field.
  // duration === 0 means no auto-dismiss.
  // Any positive value triggers dismiss after that many ms.
  if (typeof props.duration === "number" && props.duration > 0) {
    setTimeout(() => dismiss(), props.duration)
  }

  return {
    id,
    dismiss,
    update,
  }
}

// ---------------------------------------------------------------------------
// Convenience helper functions (Requirement 1.5)
// ---------------------------------------------------------------------------

type ToastOptions = Omit<Toast, "toastVariant">

/** Show a success toast. */
export function toastSuccess(options: ToastOptions) {
  return toast({ ...options, toastVariant: "success" })
}

/** Show an error toast. */
export function toastError(options: ToastOptions) {
  return toast({ ...options, toastVariant: "error" })
}

/** Show an info toast. */
export function toastInfo(options: ToastOptions) {
  return toast({ ...options, toastVariant: "info" })
}

/** Show a warning toast. */
export function toastWarning(options: ToastOptions) {
  return toast({ ...options, toastVariant: "warning" })
}

/** Show a loading toast. Pass `duration: 0` (the default for loading) to keep
 *  it visible until manually dismissed. Returns dismiss/update handles. */
export function toastLoading(options: ToastOptions) {
  return toast({ duration: 0, ...options, toastVariant: "loading" })
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

function useToast() {
  const [state, setState] = React.useState<State>(memoryState)

  React.useEffect(() => {
    listeners.push(setState)
    return () => {
      const index = listeners.indexOf(setState)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }, [state])

  return {
    ...state,
    toast,
    dismiss: (toastId?: string) => dispatch({ type: "DISMISS_TOAST", toastId }),
  }
}

export { useToast, toast }
