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
    console.log("getAllTodos error: ", error)
    return new Records([])
  }
  return new Records(((data ?? []) as RecordDto[]).map(toRecordDomain))
}

export const insertTodo = async (title: string, time: number): Promise<{record: Record, error: boolean}> => {
  const { data, error } = await supabase
    .from("study-record")
    .insert({ title: title, time: time })
    .select()
  if (error) {
    console.log(error)
    return { record: {} as Record, error: true }
  }
  return { record: toRecordDomain((data as RecordDto[])[0]), error: false }
}

export const updateTodo = async (id: number, title: string, time: number): Promise<{record: Record, error: boolean}> => {
  const { data, error } = await supabase
    .from("study-record")
    .update({ title: title, time: time })
    .eq("id", id)
    .select()
  if (error) {
    console.log(error)
    return { record: {} as Record, error: true }
  }
  return { record: toRecordDomain((data as RecordDto[])[0]), error: false }
}

export const deleteTodo = async (id: number): Promise<{record: Record[], error: boolean}> => {
  const { data, error } = await supabase
    .from("study-record")
    .delete()
    .eq("id", id)
    .select()
  if (error) {
    console.log(error)
    return { record: [], error: true }
  }
  return { record: ((data ?? []) as RecordDto[]).map(toRecordDomain), error: false }
}