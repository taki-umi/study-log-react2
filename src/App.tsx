import { useEffect, useState } from "react"
import { Records } from "./domain/records"
import { getAllTodos, deleteTodo } from "./infrastructure/supabase/client"
import { InputForm } from "./components/InputForm"
import { RecordForm } from "./components/RecordForm"

export const App = () => {
  const [records, setRecords] = useState(new Records([]))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalType, setModalType] = useState<"add" | "edit">("add")
  const [recordId, setRecordId] = useState<number | undefined>(undefined)

  const fetchRecords = async () => {
    setLoading(true)
    try {
      const fetchedRecords = await getAllTodos()
      setRecords(fetchedRecords)
    }
    catch (error) {
      setError("データの取得に失敗しました")
    }
    finally {
      setLoading(false)
    }
  }

  const deleteRecord = async (id: number) => {
    setLoading(true)

    try {
      await deleteTodo(id)
      setError(null)
      setRecords(prev => prev.deleteRecord(id))
    } catch (error) {
      setError("削除に失敗しました")
      return
    } finally {
      setLoading(false)
    }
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
            <button onClick={() => {
              setModalType("add");
              setIsModalOpen(true);
            }} className="mt-6 bg-sky-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-sky-700 transition-colors">
              新規作成
            </button>
            {isModalOpen && (
              <RecordForm submitMode={modalType} records={records} setRecords={setRecords} isModalOpen={isModalOpen} setIsModalOpen={setIsModalOpen} recordId={recordId} />
            )}
            {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}

            <div className="mt-6 rounded-2xl border border-slate-200 overflow-hidden">
              <table className="w-full border-collapse">
                <thead className="bg-sky-600">
                  <tr>
                    <th className="text-left text-xs font-medium text-white px-4 py-3">タイトル</th>
                    <th className="text-left text-xs font-medium text-white px-4 py-3">学習時間</th>
                    <th className="px-4 py-3" />
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.getRecordList().map((record) => (
                    <tr key={record.id} className="bg-white hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-slate-700">{record.title}</td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-800">{record.time}分</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          data-testid={`delete-button-${record.id}`}
                          onClick={() => deleteRecord(record.id)}
                          disabled={loading}
                          className="text-slate-400 hover:text-rose-500 transition-colors text-sm"
                        >
                          削除
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          data-testid={`edit-button-${record.id}`}
                          onClick={() => {
                            setModalType("edit");
                            setIsModalOpen(true);
                            setRecordId(record.id);
                          }}
                          disabled={loading}
                          className="text-slate-400 hover:text-sky-500 transition-colors text-sm"
                        >
                          編集
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 bg-sky-50 text-sky-900 rounded-xl p-4 text-right">
              <p className="font-bold">
                合計時間：{records.getTotalTime()}分
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
export default App
