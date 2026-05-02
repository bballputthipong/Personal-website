export default function DebugPage() {
    return (
        <div className="p-20 text-center">
            <h1 className="text-2xl font-bold">System Debug Page</h1>
            <p className="mt-4">If you can see this, the Layout and Navigation are working correctly.</p>
            <p className="text-slate-500 text-sm">Timestamp: {new Date().toISOString()}</p>
        </div>
    )
}
