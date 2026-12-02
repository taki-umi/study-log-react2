import { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form"
import Modal from "react-modal";
import { insertTodo } from "../infrastructure/supabase/client"
import { Records } from "../domain/records"


type Inputs = {
  title: string
  time: number
}

type InputFormProps = {
  isModalOpen: boolean
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>
  records: Records
  setRecords: React.Dispatch<React.SetStateAction<Records>>
}

export const InputForm = ({ isModalOpen, setIsModalOpen, records, setRecords }: InputFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Inputs>()

  const [loading, setLoading] = useState(false)

  const onSubmit: SubmitHandler<Inputs> = (data) => {
    addTodo(data)
    reset()
  }

  const addTodo = async (data: Inputs) => {
    setLoading(true)
    const newRecord = await insertTodo(data.title, data.time)
    if (newRecord.error) {
      setLoading(false)
      return
    }
    setRecords(new Records([...records.getRecordList(), newRecord.record]))
    setLoading(false)
    setIsModalOpen(false)
  }

  return (
    <Modal isOpen={isModalOpen} ariaHideApp={false} className="border-0 rounded-lg shadow-lg p-6 w-full max-w-md mx-auto mt-20 bg-white relative">
      <button onClick={() => setIsModalOpen(false)} className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 transition-colors">
              ×
      </button>
      <h2 className="text-lg font-medium text-slate-800">学習記録の追加</h2>
      <p className="mt-1 text-sm text-slate-500">タイトルと学習時間を入力してください</p>
      <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mt-6 flex flex-col items-left gap-3">
              <input
                type="text"
                placeholder="タイトル"
                {...register("title", {
                  required: "内容の入力は必須です",
                  maxLength: {
                    value: 20,
                    message: "タイトルは20文字以内で入力してください",
                  },
                })}
                className="flex-1 min-w-0 bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                disabled={loading}
              />
              {errors.title && <p className="text-red-500 text-sm text-red-500">{errors.title.message}</p>}
              <input
                type="number"
                placeholder="時間（分）"
                className="w-28 bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                {...register("time", {
                  valueAsNumber: true,
                  required: "時間の入力は必須です",
                  min: {
                    value: 0,
                    message: "時間は0以上である必要があります",
                  },
                })}
                disabled={loading}
              />
              {errors.time && <p className="text-red-500 text-sm text-red-500">{errors.time.message}</p>}

              <button
                type="submit"
                disabled={loading}
                className="bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium rounded-lg px-4 py-2 transition-colors"
              >
                追加
              </button>
            </div>
      </form>
      {loading && <p className="mt-3 text-sm text-slate-500">追加中...</p>}
    </Modal>
  )
}