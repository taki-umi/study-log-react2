import { useEffect, useState } from "react"
import { Record } from "./domain/record"
import { getAllTodos, insertTodo, deleteTodo } from "./lib/clients/supabase"

export const App = () => {
  const [records, setRecords] = useState<Record[]>([])
  const [loading, setLoading] = useState(false)
  const [title, setTitle] = useState("")
  const [time, setTime] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const fetchRecords = async () => {
    setLoading(true)
    const records = await getAllTodos()
    setRecords(records)
    setLoading(false)
  }

  const addTodo = async () => {
    setLoading(true)
    if (!title || !Number.isFinite(time) || time <= 0) {
      setError("タイトルと時間を正しく入力してください")
      setLoading(false)
      return
    }
    setError(null)
    const newRecord = await insertTodo(title, time)
    if (newRecord.error) {
      setError("追加に失敗しました")
      setLoading(false)
      return
    }
    setError(null)
    setRecords([...records, newRecord.record])
    setTitle("")
    setTime(0)
    setLoading(false)
  }

  const deleteRecord = async (id: number) => {
    setLoading(true)
    const result = await deleteTodo(id)
    if (result.error) {
      setError("削除に失敗しました")
      setLoading(false)
      return
    }
    setError(null)
    setRecords(records.filter((record) => record.id !== id))
    setLoading(false)
  }

  useEffect(() => {
    fetchRecords()
  }, [])

  return (
    <div className="min-h-screen bg-sky-50/30 flex justify-center px-4 py-10">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl/80 p-8">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">学習記録一覧</h1>

        {loading ? (
          <p className="mt-3 text-sm text-slate-500">読み込み中...</p>
        ) : (
          <>
            <div className="mt-6 flex items-center gap-3">
              <input
                type="text"
                placeholder="タイトル"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="flex-1 min-w-0 bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              />
              <input
                type="number"
                placeholder="時間（分）"
                value={time}
                onChange={(e) => setTime(Number(e.target.value))}
                className="w-28 bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              />
              <button
                onClick={addTodo}
                disabled={loading}
                className="bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium rounded-lg px-4 py-2 transition-colors"
              >
                追加
              </button>
            </div>
            {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}

            <table className="mt-6 w-full border-separate border-spacing-y-3">
              <thead>
                <tr>
                  <th className="text-left text-xs font-medium text-slate-500 px-4">タイトル</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4">学習時間</th>
                  <th className="px-4" />
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr
                    key={record.id}
                    className="bg-white border border-slate-100 rounded-xl shadow-sm"
                  >
                    <td className="px-4 py-4 rounded-l-xl border-y border-l border-slate-100 text-sm text-slate-700">
                      {record.title}
                    </td>
                    <td className="px-4 py-4 border-y border-slate-100 text-sm font-medium text-slate-800">
                      {record.time}分
                    </td>
                    <td className="px-4 py-4 rounded-r-xl border-y border-r border-slate-100 text-right">
                      <button
                        onClick={() => deleteRecord(record.id)}
                        disabled={loading}
                        className="text-slate-400 hover:text-rose-500 transition-colors text-sm"
                      >
                        削除
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-6 bg-sky-50 text-sky-900 rounded-xl p-4 text-right">
              <p className="font-bold">
                合計時間：{records.reduce((sum, record) => sum + record.time, 0)}分
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
export default App
