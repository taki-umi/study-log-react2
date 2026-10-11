import App from "../App";
import { render, screen } from "@testing-library/react";

jest.mock("../lib/clients/supabase", () => ({
  getAllTodos: jest.fn().mockResolvedValue([ { id: 1, title: "英作文", time: 60 }, { id: 2, title: "英会話", time: 30 }, { id: 3, title: "単語学習", time: 45 } ]),
  insertTodo: jest.fn().mockResolvedValue({ error: null, record: { id: 4, title: "新しい記録", time: 60 } }),
  deleteTodo: jest.fn().mockResolvedValue({ error: null }),
}))

describe("画面表示関連", () => {
  it("画面表示時、「学習記録一覧」が表示されること", () => {
    render(<App />);
    expect(screen.getByText("学習記録一覧")).toBeInTheDocument();
  });

  it("画面表示時、ローディング画面が表示されること（データ取得時）", () => {
    // Given: データ取得中の状態
    // When: 画面表示時
    render(<App />);

    // Then: ローディング画面が表示されること
    expect(screen.getByText("読み込み中...")).toBeInTheDocument();
  });

  it("画面表示時、取得した学習記録が表示されること", async () => {
    // Given: データ取得済みの状態
    // When: 画面表示時
    render(<App />);

    // Then: 取得した学習記録が表示されること
    expect(await screen.findByText("英作文", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("60分")).toBeInTheDocument();
    expect(screen.getByText("英会話", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("30分")).toBeInTheDocument();
    expect(screen.getByText("単語学習", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("45分")).toBeInTheDocument();
  });
});
