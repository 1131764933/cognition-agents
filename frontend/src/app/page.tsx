import Link from "next/link";

// 圆形布局算法配置 - 放大到全屏
const CENTER_X = 600;
const CENTER_Y = 400;
const RADIUS = 320; // 增大半径

// 八爪鱼模块配置（按圆形均匀分布，从正上方顺时针）
const modules = [
  { name: "输入", href: "/input", color: "#00bcd4", angle: -150 },      // 左下
  { name: "认知推导", href: "/cognition/mindmap", color: "#2196f3", angle: -110 }, // 左下偏上
  { name: "问答验证", href: "/cognition/qa", color: "#8e44ad", angle: -70 },  // 顶部偏左
  { name: "执行", href: "/execution", color: "#27ae60", angle: -30 },   // 右上
  { name: "反馈", href: "/feedback", color: "#f39c12", angle: 30 },     // 右下
  { name: "控制台", href: "/control/console", color: "#555555", angle: 70 },   // 右下偏上
  { name: "归档台", href: "/archive", color: "#16a085", angle: 110 },   // 左下
];

// 将角度转换为弧度
function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

// 计算节点位置
function getNodePosition(angleDeg: number) {
  const angle = degToRad(angleDeg);
  return {
    x: CENTER_X + RADIUS * Math.cos(angle),
    y: CENTER_Y + RADIUS * Math.sin(angle),
  };
}

// 生成八爪鱼触手路径（三次贝塞尔曲线）
// 规则：起点=中心底部 → 控制点1=起点下方 → 控制点2=终点上方 → 终点=节点中心
function generateTentaclePath(nodeX: number, nodeY: number) {
  // 起点：中心底部稍微往下一点
  const startX = CENTER_X;
  const startY = CENTER_Y + 50;
  
  // 控制点1：向下延伸更多
  const control1X = CENTER_X;
  const control1Y = CENTER_Y + 200;
  
  // 控制点2：向上延伸到节点附近
  const control2X = nodeX;
  const control2Y = nodeY - 150;
  
  // 终点：节点中心
  const endX = nodeX;
  const endY = nodeY;
  
  return `M ${startX} ${startY} C ${control1X} ${control1Y}, ${control2X} ${control2Y}, ${endX} ${endY}`;
}

export default function Home() {
  return (
    <div className="octopus-page">
      <div className="octopus-container">
        <svg 
          className="octopus-svg" 
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* 绘制7条触手 - 先向下弯，再向上弯 */}
          {modules.map((module, index) => {
            const pos = getNodePosition(module.angle);
            return (
              <path
                key={`tentacle-${index}`}
                d={generateTentaclePath(pos.x, pos.y)}
                stroke={module.color}
                strokeWidth="6"
                fill="none"
                strokeLinecap="round"
                opacity="0.85"
              />
            );
          })}
        </svg>

        {/* 🐙 中心脑袋 - 认知学习（固定居中） */}
        <Link href="/input" className="octopus-head">
          <span className="head-icon">🧠</span>
          <span className="head-text">认知学习</span>
        </Link>

        {/* 7个模块节点 - 圆形均匀分布 */}
        {modules.map((module, index) => {
          const pos = getNodePosition(module.angle);
          return (
            <Link
              key={`node-${index}`}
              href={module.href}
              className="tentacle-node"
              style={{
                left: `${(pos.x / 1200) * 100}%`,
                top: `${(pos.y / 800) * 100}%`,
                background: `linear-gradient(135deg, ${module.color}, ${darkenColor(module.color, 20)})`,
              }}
            >
              <span className="node-num">{index + 1}</span>
              <span className="node-text">{module.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

// 辅助函数：加深颜色
function darkenColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max((num >> 16) - amt, 0);
  const G = Math.max(((num >> 8) & 0x00ff) - amt, 0);
  const B = Math.max((num & 0x0000ff) - amt, 0);
  return `#${(1 << 24 | R << 16 | G << 8 | B).toString(16).slice(1)}`;
}
