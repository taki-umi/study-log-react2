import { createClient } from "@supabase/supabase-js"
import { Record } from "../../domain/record"
import { Records } from "../../domain/records"
import { RecordDto, toRecordDomain } from "./dto"

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)

export const getAllTodos = async (): Promise<Records> => {
  const { data, error } = await supabase.from("study-record").select("*")
  if (error) {
    throw new Error("Failed to fetch records")
  }
  return new Records(((data ?? []) as RecordDto[]).map(toRecordDomain))
}

export const insertTodo = async (title: string, time: number): Promise<{record: Record}> => {
  const { data, error } = await supabase
    .from("study-record")
    .insert({ title: title, time: time })
    .select()
  if (error) {
    throw new Error("Failed to insert record")
  }
  return { record: toRecordDomain((data as RecordDto[])[0]) }
}

export const updateTodo = async (id: number, title: string, time: number): Promise<{record: Record}> => {
  const { data, error } = await supabase
    .from("study-record")
    .update({ title: title, time: time })
    .eq("id", id)
    .select()
  if (error) {
    throw new Error("Failed to update record")
  }
  return { record: toRecordDomain((data as RecordDto[])[0]) }
}

export const deleteTodo = async (id: number): Promise<{record: Record[]}> => {
  const { data, error } = await supabase
    .from("study-record")
    .delete()
    .eq("id", id)
    .select()
  if (error) {
    throw new Error("Failed to delete record")
  }
  return { record: ((data ?? []) as RecordDto[]).map(toRecordDomain) }
}