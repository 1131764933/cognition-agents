import Link from "next/link";

export default function Home() {
  return (
    <div className="home-page">
      {/* 八爪鱼思维导图 🐙 */}
      <div className="octopus-container">
        <svg className="octopus-lines" viewBox="0 0 600 450">
          {/* 八爪鱼腿 - 从中心脑袋出发，先向下弯，再向上弯到末端 */}
          
          {/* 1. 输入 - 蓝色 - 左下 */}
          <path d="M300 50 Q260 150 120 250 Q60 300 30 338" stroke="#3b82f6" strokeWidth="4" fill="none" strokeLinecap="round" opacity="1" />
          
          {/* 2. 认知推导 - 浅蓝 - 右下 */}
          <path d="M300 50 Q340 150 480 250 Q540 300 570 338" stroke="#00D4FF" strokeWidth="4" fill="none" strokeLinecap="round" opacity="1" />
          
          {/* 3. 问答验证 - 紫色 - 右 */}
          <path d="M300 50 Q380 120 520 180 Q560 210 588 225" stroke="#8b5cf6" strokeWidth="4" fill="none" strokeLinecap="round" opacity="1" />
          
          {/* 4. 执行 - 绿色 - 顶部居中 */}
          <path d="M300 50 Q300 100 300 100" stroke="#10b981" strokeWidth="4" fill="none" strokeLinecap="round" opacity="1" />
          
          {/* 5. 反馈 - 橙色 - 左 */}
          <path d="M300 50 Q220 120 80 180 Q40 210 12 225" stroke="#f59e0b" strokeWidth="4" fill="none" strokeLinecap="round" opacity="1" />
          
          {/* 6. 控制台 - 灰色 - 左下偏上 */}
          <path d="M300 50 Q240 140 130 220 Q80 260 90 293" stroke="#9ca3af" strokeWidth="4" fill="none" strokeLinecap="round" opacity="1" />
          
          {/* 7. 归档台 - 青色 - 右下偏上 */}
          <path d="M300 50 Q360 140 470 220 Q520 260 510 293" stroke="#14b8a6" strokeWidth="4" fill="none" strokeLinecap="round" opacity="1" />
        </svg>

        {/* 🐙 脑袋 - 认知学习 */}
        <Link href="/input" className="octopus-head">
          <span className="head-icon">🧠</span>
          <span className="head-text">认知学习</span>
        </Link>

        {/* 触手末端的模块 - 7个节点均匀分布 */}
        {/* 1. 输入 - 蓝色 */}
        <Link href="/input" className="tentacle-node node-blue">
          <span className="node-num">1</span>
          <span className="node-text">输入</span>
        </Link>

        {/* 2. 认知推导 - 浅蓝 */}
        <Link href="/cognition/mindmap" className="tentacle-node node-cyan">
          <span className="node-num">2</span>
          <span className="node-text">认知推导</span>
        </Link>

        {/* 3. 问答验证 - 紫色 */}
        <Link href="/cognition/qa" className="tentacle-node node-purple">
          <span className="node-num">3</span>
          <span className="node-text">问答验证</span>
        </Link>

        {/* 4. 执行 - 绿色 */}
        <Link href="/execution" className="tentacle-node node-green">
          <span className="node-num">4</span>
          <span className="node-text">执行</span>
        </Link>

        {/* 5. 反馈 - 橙色 */}
        <Link href="/feedback" className="tentacle-node node-orange">
          <span className="node-num">5</span>
          <span className="node-text">反馈</span>
        </Link>

        {/* 6. 控制台 - 灰色 */}
        <Link href="/control/console" className="tentacle-node node-gray">
          <span className="node-num">6</span>
          <span className="node-text">控制台</span>
        </Link>

        {/* 7. 归档台 - 青色 */}
        <Link href="/archive" className="tentacle-node node-teal">
          <span className="node-num">7</span>
          <span className="node-text">归档台</span>
        </Link>
      </div>
    </div>
  );
}
