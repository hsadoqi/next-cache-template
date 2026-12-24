export function AccountField({
  name,
  label,
  ...props
}: { name: string; label: string } & Omit<
  React.ComponentProps<'input'>,
  'id' | 'name' | 'className'
>) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        required
        className="border-input focus-visible:border-ring focus-visible:ring-ring/30 h-8 min-w-0 rounded-md border bg-transparent px-2.5 text-sm outline-none focus-visible:ring-2"
        {...props}
      />
    </div>
  )
}
