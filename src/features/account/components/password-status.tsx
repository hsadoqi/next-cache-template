import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'
import { Check, Circle, X } from 'lucide-react'
import type {
  getRequirements,
  MatchStatus,
  RequirementStatus,
} from '../password-feedback'

const looks = {
  met: { Icon: Check, color: 'text-success', spoken: 'met' },
  pending: {
    Icon: Circle,
    color: 'text-muted-foreground',
    spoken: 'not met yet',
  },
  checking: {
    Icon: Spinner,
    color: 'text-muted-foreground',
    spoken: 'checking',
  },
  failed: { Icon: X, color: 'text-destructive', spoken: 'not met' },
}

function StatusLine({
  status,
  children,
}: {
  status: RequirementStatus
  children: React.ReactNode
}) {
  const { Icon, color } = looks[status]
  return (
    <span
      className={cn(
        'flex items-center gap-2 text-sm motion-safe:transition-colors',
        color,
      )}
    >
      <Icon aria-hidden className="size-4 shrink-0" />
      <span>{children}</span>
    </span>
  )
}

/**
 * The password rules, each ticked as it is met. Screen readers hear only when
 * all are met, not a change on every key.
 */
export function PasswordRequirements({
  requirements,
}: {
  requirements: ReturnType<typeof getRequirements>
}) {
  const allMet = requirements.every(({ status }) => status === 'met')
  return (
    <>
      <ul className="flex flex-col gap-1">
        {requirements.map(({ label, status }, index) => (
          <li key={index} data-status={status}>
            <StatusLine status={status}>
              {label}
              <span className="sr-only">: {looks[status].spoken}</span>
            </StatusLine>
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">
        {allMet ? 'The password meets every requirement.' : ''}
      </p>
    </>
  )
}

/** Always in the page, so a screen reader announces each change. */
export function PasswordMatch({ status }: { status: MatchStatus }) {
  return (
    // While empty, take back the gap the field leaves around it
    <div role="status" className="empty:-mt-2">
      {status === 'match' && (
        <StatusLine status="met">The passwords match.</StatusLine>
      )}
      {status === 'mismatch' && (
        <StatusLine status="failed">The passwords don’t match.</StatusLine>
      )}
    </div>
  )
}
