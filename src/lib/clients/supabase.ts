import { createClient } from "@supabase/supabase-js"
import { Record } from "../../domain/record"

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)

export const getAllTodos = async (): Promise<Record[]> => {
  const { data, error } = await supabase.from("study-record").select("*")
  if (error) {
    console.log("getAllTodos error: ", error)
    return []
  }
  return data as Record[]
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
  return { record: (data as Record[])[0], error: false }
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
  return { record: data as Record[], error: false }
}