import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import type {
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactElement,
  ReactNode,
  Ref,
} from 'react'
import { createPortal } from 'react-dom'
import { createPopper } from '@popperjs/core'
import type { Instance, Placement } from '@popperjs/core'
import '../styles/Tooltip.css'

interface AnchorProps {
  ref?: Ref<HTMLElement>
  onMouseEnter?: (e: ReactMouseEvent<HTMLElement>) => void
  onMouseLeave?: (e: ReactMouseEvent<HTMLElement>) => void
  onFocus?: (e: ReactFocusEvent<HTMLElement>) => void
  onBlur?: (e: ReactFocusEvent<HTMLElement>) => void
  onClick?: (e: ReactMouseEvent<HTMLElement>) => void
  onKeyDown?: (e: ReactKeyboardEvent<HTMLElement>) => void
  'aria-describedby'?: string
}

export interface TooltipProps {
  children: ReactElement
  /** Heading shown in the tooltip. */
  title?: ReactNode
  /** Optional supporting copy shown under the title. */
  description?: ReactNode
  /** Optional keyboard shortcut rendered as a key cap. */
  shortcut?: string
  /** Fully custom body, takes precedence over title/description/shortcut. */
  content?: ReactNode
  placement?: Placement
  /** Hover delay in ms before the tooltip appears. */
  delay?: number
  disabled?: boolean
}

function assignRef(ref: Ref<unknown> | undefined, value: unknown) {
  if (typeof ref === 'function') ref(value)
  else if (ref) (ref as { current: unknown }).current = value
}

/**
 * Lightweight tooltip built on Popper. It renders into a portal so tooltips
 * escape scroll containers (sidebar, map panes) and stay correctly positioned.
 */
export function Tooltip({
  children,
  title,
  description,
  shortcut,
  content,
  placement = 'top',
  delay = 150,
  disabled = false,
}: TooltipProps) {
  const tooltipId = useId()
  const anchorRef = useRef<HTMLElement | null>(null)
  const tooltipRef = useRef<HTMLDivElement | null>(null)
  const popperRef = useRef<Instance | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [visible, setVisible] = useState(false)

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = undefined
    }
  }, [])

  const show = useCallback((immediate = false) => {
    if (disabled) return
    clearTimer()
    if (immediate) {
      setVisible(true)
      return
    }
    timerRef.current = setTimeout(() => setVisible(true), delay)
  }, [clearTimer, delay, disabled])

  const hide = useCallback(() => {
    clearTimer()
    timerRef.current = setTimeout(() => setVisible(false), 60)
  }, [clearTimer])

  useEffect(() => clearTimer, [clearTimer])

  useEffect(() => {
    if (!visible) return
    const anchor = anchorRef.current
    const tooltip = tooltipRef.current
    if (!anchor || !tooltip) return

    const popper = createPopper(anchor, tooltip, {
      placement,
      strategy: 'fixed',
      modifiers: [
        { name: 'offset', options: { offset: [0, 8] } },
        { name: 'preventOverflow', options: { padding: 8 } },
        { name: 'arrow', options: { element: tooltip.querySelector('[data-popper-arrow]'), padding: 6 } },
        { name: 'flip', options: { fallbackPlacements: ['top', 'bottom', 'right', 'left'] } },
      ],
    })
    popperRef.current = popper

    return () => {
      popper.destroy()
      if (popperRef.current === popper) popperRef.current = null
    }
  }, [visible, placement])

  if (!title && !description && !shortcut && content == null) {
    return children
  }

  const childProps = children.props as AnchorProps

  const anchor = cloneElement(children as ReactElement<AnchorProps>, {
    ref: (node: HTMLElement | null) => {
      anchorRef.current = node
      assignRef(childProps.ref, node)
    },
    onMouseEnter: (e: ReactMouseEvent<HTMLElement>) => {
      childProps.onMouseEnter?.(e)
      show()
    },
    onMouseLeave: (e: ReactMouseEvent<HTMLElement>) => {
      childProps.onMouseLeave?.(e)
      hide()
    },
    onFocus: (e: ReactFocusEvent<HTMLElement>) => {
      childProps.onFocus?.(e)
      show(true)
    },
    onBlur: (e: ReactFocusEvent<HTMLElement>) => {
      childProps.onBlur?.(e)
      hide()
    },
    onClick: (e: ReactMouseEvent<HTMLElement>) => {
      childProps.onClick?.(e)
      hide()
    },
    onKeyDown: (e: ReactKeyboardEvent<HTMLElement>) => {
      childProps.onKeyDown?.(e)
      if (e.key === 'Escape') hide()
    },
    'aria-describedby': visible ? tooltipId : childProps['aria-describedby'],
  })

  return (
    <>
      {anchor}
      {visible &&
        createPortal(
          <div
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            className="tooltip"
            data-placement={placement}
          >
            {content ?? (
              <>
                {title && <div className="tooltip-title">{title}</div>}
                {description && <div className="tooltip-description">{description}</div>}
                {shortcut && (
                  <div className="tooltip-shortcut">
                    <kbd>{shortcut}</kbd>
                  </div>
                )}
              </>
            )}
            <div className="tooltip-arrow" data-popper-arrow />
          </div>,
          document.body,
        )}
    </>
  )
}
