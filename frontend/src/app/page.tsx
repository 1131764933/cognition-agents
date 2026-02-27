import Link from "next/link";

export default function Home() {
  return (
    <div className="grid gap-4">
      <section className="card">
        <h1 className="text-2xl font-semibold">学习总览</h1>
        <p className="muted">
          本地优先的认知学习工作流。你可以上传学习输入、记录每轮动作，并查看归档差异。
        </p>
      </section>
      <section className="grid grid-2">
        <article className="card">
          <h2 className="text-lg font-semibold">输入台</h2>
          <p className="muted">
            上传文件或粘贴文本，生成当前轮次输入包。
          </p>
          <Link href="/input">
            <button>打开输入台</button>
          </Link>
        </article>
        <article className="card">
          <h2 className="text-lg font-semibold">执行台</h2>
          <p className="muted">
            保存行动卡，并提交本轮执行证据。
          </p>
          <Link href="/action">
            <button>打开执行台</button>
          </Link>
        </article>
        <article className="card">
          <h2 className="text-lg font-semibold">归档台</h2>
          <p className="muted">
            查看已完成轮次，并与上一轮对比。
          </p>
          <Link href="/archive">
            <button>打开归档台</button>
          </Link>
        </article>
        <article className="card">
          <h2 className="text-lg font-semibold">工作区路径</h2>
          <p className="muted">
            数据会保存在前端目录外的 <code>study/workspace</code>。
          </p>
          <p className="muted">当前 MVP 不接入模型 API。</p>
        </article>
      </section>
    </div>
  );
}
