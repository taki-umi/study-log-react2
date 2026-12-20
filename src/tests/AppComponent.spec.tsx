import App from "../App";
import { render, screen, waitForElementToBeRemoved } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.mock("../infrastructure/supabase/client", () => {
  const { Records } = jest.requireActual("../domain/records");
  return {
    getAllTodos: jest.fn().mockResolvedValue(new Records([ { id: 1, title: "英作文", time: 60 }, { id: 2, title: "英会話", time: 30 }, { id: 3, title: "単語学習", time: 45 } ])),
    insertTodo: jest.fn().mockImplementation((title: string, time: number) => ({ error: false, record: { id: 4, title, time: Number(time) } })),
    deleteTodo: jest.fn().mockResolvedValue({ error: false }),
    updateTodo: jest.fn().mockImplementation((id: number, title: string, time: number) => ({ error: false, record: { id, title, time: Number(time) } })),
  };
})

describe("画面表示関連", () => {
  it("画面表示時、「学習記録一覧」が表示されること", () => {
    render(<App />);
    expect(screen.getByText("学習記録一覧")).toBeInTheDocument();
  });

  it("画面表示時、ローディング画面が表示されること（データ取得時）", async () => {
    // Given: データ取得中の状態
    // When: 画面表示時
    render(<App />);

    // Then: ローディング画面が表示されること
    expect(screen.getByText("読み込み中...")).toBeInTheDocument();
    await waitForElementToBeRemoved(() => screen.queryByText("読み込み中..."));
  });

  it("画面表示時、取得した学習記録が表示されること", async () => {
    // Given: データ取得済みの状態
    // When: 画面表示時
    render(<App />);

    // Then: 取得した学習記録が表示されること
    expect(await screen.findByText("英作文")).toBeInTheDocument();
    expect(screen.getByText("60分")).toBeInTheDocument();
    expect(screen.getByText("英会話")).toBeInTheDocument();
    expect(screen.getByText("30分")).toBeInTheDocument();
    expect(screen.getByText("単語学習")).toBeInTheDocument();
    expect(screen.getByText("45分")).toBeInTheDocument();
  });

  it("画面表示時、新規登録ボタンが存在すること", async () => {
    // Given: データ取得済みの状態
    // When: 画面表示時
    render(<App />);

    // Then: 新規登録ボタン・モーダルタイトル（「学習記録の追加」）が存在すること
    expect(await screen.findByText("新規作成")).toBeInTheDocument();
  });

  it("登録モーダル表示時、モーダルタイトル（「学習記録の追加」）が存在すること", async () => {
    // Given: データ取得済みの状態
    const user = userEvent.setup();
    render(<App />);

    // When: 「新規登録」ボタンをクリックする
    await user.click(await screen.findByText("新規作成"));

    // Then: モーダルタイトル（「学習記録の追加」）が存在すること
    expect(await screen.findByText("学習記録の追加")).toBeInTheDocument();
  });

  it("登録モーダルを表示し、タイトルおよび時間を入力し、「追加」ボタンをクリックした場合、新しい記録が追加されること", async () => {
    // Given: データ取得済みの状態
    const user = userEvent.setup();
    render(<App />);

    // When: 「新規登録」ボタンをクリックする
    await user.click(await screen.findByText("新規作成"));

    // And: タイトルおよび時間を入力する
    await user.type(await screen.findByPlaceholderText("タイトル"), "新しい記録");
    await user.type(await screen.findByPlaceholderText("時間（分）"), "35");

    // And: 「追加」ボタンをクリックする
    const addButton = await screen.findByText("追加");
    await user.click(addButton);

    // Then: 登録処理が実行されること
    expect(await screen.findByText("新しい記録")).toBeInTheDocument();
    expect(screen.getByText("35分")).toBeInTheDocument();
    expect(screen.getByText("合計時間：170分")).toBeInTheDocument();
  });

  it("削除ボタンをクリックした場合、対象Todoが一覧から削除されること", async () => {
    // Given: データ取得済みの状態
    const user = userEvent.setup();
    render(<App />);

    // When: 「英作文」の削除ボタンをクリックする
    await user.click(await screen.findByTestId("delete-button-1"));

    // Then: 削除処理が実行されること
    expect(await screen.findByText("英会話")).toBeInTheDocument(); // 他のTodoは残っていることを確認
    expect(screen.queryByText("英作文")).not.toBeInTheDocument();
  });

  it("登録モーダル表示時、タイトル未入力および時間が0の場合、エラーメッセージが表示されること", async () => {
    // Given: データ取得済みの状態
    const user = userEvent.setup();
    render(<App />);

    // When: 「新規登録」ボタンをクリックする
    await user.click(await screen.findByText("新規作成"));

    // And: 「追加」ボタンをクリックする
    const addButton = await screen.findByText("追加");
    await user.click(addButton);

    // Then: エラーメッセージが表示されること
    expect(await screen.findByText("内容の入力は必須です")).toBeInTheDocument();
    expect(screen.getByText("時間は1以上である必要があります")).toBeInTheDocument();
  });

  it("編集モーダルの表示時、モーダルタイトル（「記録編集」）が存在すること", async () => {
    // Given: データ取得済みの状態
    const user = userEvent.setup();
    render(<App />);

    // When: 「英作文」の編集ボタンをクリックする
    await user.click(await screen.findByTestId("edit-button-1"));

    // Then: モーダルタイトル（「記録編集」）が存在すること
    expect(await screen.findByText("記録編集")).toBeInTheDocument();
  });

  it("編集モーダルを表示し、タイトルおよび時間を入力し、「保存」ボタンをクリックした場合、対象の記録が更新されること", async () => {
    // Given: データ取得済みの状態
    const user = userEvent.setup();
    render(<App />);

    // When: 「英作文」の編集ボタンをクリックする
    await user.click(await screen.findByTestId("edit-button-1"));

    // And: タイトルおよび時間を入力する
    const titleInput = await screen.findByPlaceholderText("タイトル");
    const timeInput = await screen.findByPlaceholderText("時間（分）");
    await user.clear(titleInput);
    await user.type(titleInput, "更新された記録");
    await user.clear(timeInput);
    await user.type(timeInput, "90");

    // And: 「保存」ボタンをクリックする
    const saveButton = await screen.findByText("保存");
    await user.click(saveButton);

    // Then: 更新処理が実行されること
    expect(await screen.findByText("更新された記録")).toBeInTheDocument();
    expect(screen.getByText("90分")).toBeInTheDocument();
    expect(screen.getByText("合計時間：165分")).toBeInTheDocument();
  });
});
