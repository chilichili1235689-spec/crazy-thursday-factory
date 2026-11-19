interface StyleGroup {
  label: string;
  styles: readonly { label: string; traits?: string }[];
}

export const styleGroups: readonly StyleGroup[] = [
  {
    label: "社交平台",
    styles: [
      { label: "知乎高赞回答体", traits: "谢邀、亲身经历、层层分析、突然反转" },
      { label: "贴吧老哥体", traits: "口语化、吐槽、抽象玩梗、神转折" },
      { label: "小红书避雷体", traits: "情绪化标题、真实体验、避雷提醒" },
      { label: "豆瓣长评体", traits: "细腻观察、主观评论、深度分析" },
      { label: "B站弹幕体", traits: "密集吐槽、弹幕互动、集体整活" },
      { label: "微博热搜爆料体", traits: "吃瓜爆料、事件时间线、爆炸性结尾" },
      { label: "微信群聊记录体", traits: "多人对话、消息撤回、群友接梗" },
      { label: "古早 QQ 空间体", traits: "火星文、非主流符号、伤感语录、青春回忆" },
    ],
  },
  {
    label: "通报与纪实",
    styles: [
      { label: "官方通报体", traits: "严肃措辞、客观陈述、事件调查、规范结论" },
      { label: "学术论文体", traits: "学术术语、摘要、研究方法、数据分析、严谨结论" },
      { label: "新闻报道" },
      { label: "伪纪录片" },
    ],
  },
  {
    label: "网文套路",
    styles: [
      { label: "起点男频爽文", traits: "废柴逆袭、系统觉醒、战力升级、震惊众人" },
      { label: "番茄反转短篇", traits: "强开头、快节奏、密集冲突、连续反转" },
      { label: "古早霸总文学", traits: "豪门恩怨、契约关系、夸张对白、强势宠爱" },
      { label: "重生复仇文学", traits: "重生归来、命运改写、步步布局、复仇逆袭" },
      { label: "修仙渡劫文学", traits: "灵根境界、宗门恩怨、天道雷劫、飞升成仙" },
    ],
  },
  {
    label: "日常与情感",
    styles: [
      { label: "晋江系言情", traits: "情绪细腻、人物关系、暧昧拉扯、心理描写" },
      { label: "青春疼痛文学", traits: "青春遗憾、忧伤独白、回忆与错过" },
      { label: "校园青春" },
      { label: "职场文学" },
    ],
  },
  {
    label: "游戏与二次元",
    styles: [
      { label: "DND 跑团体", traits: "DM 旁白、D20 骰子、属性检定、冒险与失败判定" },
      { label: "克苏鲁跑团体", traits: "调查员、理智检定、不可名状的存在、诡异事件" },
      { label: "乙女游戏体", traits: "角色对话、好感度、心动选项、隐藏结局" },
      { label: "日式轻小说体", traits: "夸张标题、内心吐槽、奇妙日常、轻快对白" },
      { label: "Galgame 体", traits: "对话框、分支选项、角色心理活动、多重结局" },
      { label: "RPG 任务日志体", traits: "任务发布、经验值、NPC、隐藏奖励" },
      { label: "无限流副本体", traits: "副本规则、任务目标、危险倒计时、生存挑战" },
      { label: "游戏系统公告体", traits: "系统提示、技能解锁、异常事件、版本更新通知" },
      { label: "游戏日志" },
    ],
  },
  {
    label: "悬疑与怪谈",
    styles: [
      { label: "悬疑惊悚" },
      { label: "克苏鲁" },
      { label: "论坛怪谈" },
    ],
  },
  {
    label: "幻想与江湖",
    styles: [
      { label: "赛博朋克" },
      { label: "童话" },
      { label: "古风" },
      { label: "武侠" },
      { label: "史诗" },
    ],
  },
  {
    label: "叙事与表达",
    styles: [
      { label: "意识流" },
      { label: "黑色幽默" },
      { label: "荒诞主义" },
      { label: "魔幻现实主义" },
    ],
  },
];

export function getStyleTraits(label: string): string | undefined {
  for (const { styles } of styleGroups) {
    const style = styles.find((style) => style.label === label);
    if (style) return style.traits;
  }
  return undefined;
}
