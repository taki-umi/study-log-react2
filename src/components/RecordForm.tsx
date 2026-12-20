import Modal from "react-modal";
import { useForm, SubmitHandler } from "react-hook-form"
import { insertTodo, updateTodo } from "../infrastructure/supabase/client"
import { Records } from "../domain/records"
import { Record } from "../domain/record";
import { useState } from "react";

type ToDoInputs = {
  title: string
  time: number
}

type RecordFormProps = {
  submitMode: "add" | "edit"
  records: Records
  setRecords: React.Dispatch<React.SetStateAction<Records>>
  recordId?: number
  isModalOpen: boolean
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>
}

export const RecordForm = ({ submitMode, records, setRecords, recordId, isModalOpen, setIsModalOpen }: RecordFormProps) => {
  const [ error, setError] = useState<{ message: string } | null>(null);
  const modalTitle = submitMode === "add"
    ? "学習記録の追加"
    : "記録編集";
  const isEditMode = submitMode === "edit" && recordId !== undefined;
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<ToDoInputs>({
    defaultValues: {
      title: isEditMode ? records.getRecordById(recordId)?.title || "" : "",
      time: isEditMode ? records.getRecordById(recordId)?.time || 0 : 0
    },
  });

  const onAddSubmit: SubmitHandler<ToDoInputs> = async (data) => {
    try {
      const result = await insertTodo(data.title, data.time)
      setRecords(records.addRecord(result.record))
      return { error: false }
    } catch (error) {
      setError({ message: "追加に失敗しました" });
    } finally {
      setIsModalOpen(false)
    }
  }

  const onEditSubmit: SubmitHandler<ToDoInputs> = async (data) => {
    try {
      const result = await updateTodo(recordId!, data.title, data.time)
      setRecords(records.updateRecord(result.record))
      return { error: false }
    } catch (error) {
      return { error: true }
    } finally {
      setIsModalOpen(false)
    }
  }

  return (
    <Modal isOpen={isModalOpen} onRequestClose={() => setIsModalOpen(false)} className="border-0 rounded-lg shadow-lg p-6 w-full max-w-md mx-auto mt-20 bg-white relative">
      <button
        aria-label="閉じる"
        onClick={() => setIsModalOpen(false)}
        className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 transition-colors">
              ×
      </button>
      <h2>{modalTitle}</h2>
      <p className="mt-1 text-sm text-slate-500">タイトルと学習時間を入力してください</p>
      <form onSubmit={handleSubmit(submitMode === "add" ? onAddSubmit : onEditSubmit)}>
        <div className="mt-6 flex flex-col items-left gap-3">
          <input
            type="text"
            placeholder="タイトル"
            {...register("title", {
              required: "内容の入力は必須です",
              maxLength: {
                value: Record.TITLE_MAX,
                message: "タイトルは20文字以内で入力してください",
              },
            })}
            className="flex-1 min-w-0 bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            disabled={isSubmitting}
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
                value: 1,
                message: "時間は1以上である必要があります",
              },
            })}
            disabled={isSubmitting}
          />
          {errors.time && <p className="text-red-500 text-sm text-red-500">{errors.time.message}</p>}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium rounded-lg px-4 py-2 transition-colors"
            >
              {submitMode === "add" ? "追加" : "保存"}
            </button>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
              className="bg-slate-200 hover:bg-slate-300 text-slate-800 text-sm font-medium rounded-lg px-4 py-2 transition-colors"
            >
              キャンセル
            </button>
          </div>
        </div>
      </form>
      {isSubmitting && <p className="mt-3 text-sm text-slate-500">保存中...</p>}  
      {error && <p className="mt-3 text-sm text-rose-500">{error.message}</p>}    
    </Modal>
  )
};