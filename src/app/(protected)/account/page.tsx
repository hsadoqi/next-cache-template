import { LoadingState } from '@/components/feedback/loading-state'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ChangeEmailDialog } from '@/features/account/components/change-email-form'
import { ChangePasswordDialog } from '@/features/account/components/change-password-form'
import { ConnectedAccounts } from '@/features/account/components/connected-accounts'
import { NameForm } from '@/features/account/components/name-form'
import { Notice } from '@/features/account/components/notice'
import { SetPasswordButton } from '@/features/account/components/set-password-button'
import { linkErrorMessage } from '@/features/account/link-error'
import { providerNames, type Provider } from '@/features/account/providers'
import { getSignInMethods, requireUser } from '@/server/auth/sessions'
import { enabledProviders } from '@/server/auth/social-providers'
import type { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = { title: 'Account' }

const notices = new Map([
  ['connected', 'Connected. You can sign in with it from now on.'],
  // Both links of an email change come back here, with nothing to tell which
  [
    'email',
    'Thanks, that link worked. If your new address isn’t shown below yet, open the link we just sent to it.',
  ],
])

export default function AccountPage({ searchParams }: PageProps<'/account'>) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">Account</h1>
      <Suspense fallback={<LoadingState title="Loading your account…" />}>
        <AccountNotice searchParams={searchParams} />
        <AccountSettings />
      </Suspense>
    </main>
  )
}

async function AccountNotice({
  searchParams,
}: Pick<PageProps<'/account'>, 'searchParams'>) {
  const { error, notice } = await searchParams
  return (
    <Notice
      error={linkErrorMessage(error)}
      success={notices.get(String(notice))}
    />
  )
}

async function AccountSettings() {
  const user = await requireUser()
  const methods = await getSignInMethods()

  const hasPassword = methods.some((m) => m.providerId === 'credential')
  const accounts = (Object.keys(providerNames) as Provider[])
    .map((provider) => ({
      provider,
      id: methods.find((m) => m.providerId === provider)?.id,
    }))
    // A connected one stays listed even if its credentials were removed
    .filter(({ provider, id }) => id || enabledProviders.includes(provider))

  return (
    <>
      <Section title="Profile" description="The name shown in the app.">
        <NameForm name={user.name} />
      </Section>

      <Section title="Email" description="You sign in with this address.">
        <SettingRow value={user.email}>
          <ChangeEmailDialog email={user.email} hasPassword={hasPassword} />
        </SettingRow>
      </Section>

      {hasPassword ? (
        <Section
          title="Password"
          description="You need your current one to change it."
        >
          <SettingRow
            value={
              <>
                {/* Decoration: always the same length, whatever the password */}
                <span aria-hidden>••••••••••••</span>
                <span className="sr-only">Password is set</span>
              </>
            }
          >
            <ChangePasswordDialog email={user.email} />
          </SettingRow>
        </Section>
      ) : (
        <Section
          title="Password"
          description="You don’t have one yet. We’ll email you a link to set it."
        >
          <SetPasswordButton email={user.email} />
        </Section>
      )}

      {accounts.length > 0 && (
        <Section
          title="Connected accounts"
          description="Other ways to sign in to this account."
        >
          <ConnectedAccounts
            accounts={accounts}
            canDisconnect={methods.length > 1}
          />
        </Section>
      )}
    </>
  )
}

function Section({
  title,
  description,
  children,
}: {
  title: string
  description: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>{title}</h2>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="max-w-md">{children}</CardContent>
    </Card>
  )
}

/** What is saved now, beside the button that changes it. */
function SettingRow({
  value,
  children,
}: {
  value: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <p className="min-w-0 text-sm font-medium wrap-anywhere">{value}</p>
      {children}
    </div>
  )
}
