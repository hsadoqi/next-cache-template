export const TaskDetail = ({ id }: { id: string }) => {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Task Detail</h1>
      <p>Task ID: {id}</p>
      <div className="rounded-md border p-4">
        {/* Additional task details can be displayed here */}
        <p>More details about the task will go here.</p>
      </div>
    </div>
  )
}
