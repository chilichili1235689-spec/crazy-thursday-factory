import { Ghost, Heart, Search, Zap, createLucideIcon } from 'lucide-react'
import { styleGroups } from '../shared/styleCatalog'
import type { CopyLength } from './api'

const Alien = createLucideIcon('Alien', [
  ['path', { d: 'M12 2.5c5.6 0 9.2 3.7 9.2 8.1 0 4.6-4.7 10.9-9.2 10.9S2.8 15.2 2.8 10.6c0-4.4 3.6-8.1 9.2-8.1Z', key: 'head' }],
  ['path', { d: 'M6.3 10.1c1.8-.1 3.3 1.1 3.7 2.9-1.7.4-3.3-.6-3.7-2.9Zm11.4 0c-1.8-.1-3.3 1.1-3.7 2.9 1.7.4 3.3-.6 3.7-2.9Z', key: 'eyes' }],
  ['path', { d: 'M10.7 17a2.2 2.2 0 0 0 2.6 0', key: 'mouth' }],
])

const Clown = createLucideIcon('Clown', [
  ['path', { d: 'M5.4 5.6a2.5 2.5 0 0 0-2.6 3.8 9.5 9.5 0 1 0 18.4 0 2.5 2.5 0 0 0-2.6-3.8 9.5 9.5 0 0 0-13.2 0Z', key: 'head' }],
  ['path', { d: 'M8 10h.01M16 10h.01M12 13h.01', key: 'face' }],
  ['path', { d: 'M8.5 15.5a4.3 4.3 0 0 0 7 0', key: 'mouth' }],
])

export const primaryStyles = [
  { label: '悬疑推理', icon: Search },
  { label: '纯爱', icon: Heart },
  { label: '科幻', icon: Alien },
  { label: '都市怪谈', icon: Ghost },
  { label: '热血', icon: Zap },
  { label: '荒诞喜剧', icon: Clown },
]

const otherStyles = [
  '意识流', '黑色幽默', '荒诞主义', '魔幻现实主义', '赛博朋克', '校园青春',
  '悬疑惊悚', '伪纪录片', '克苏鲁', '童话', '古风', '武侠', '史诗',
  '职场文学', '论坛怪谈', '新闻报道', '游戏日志',
]

export const moreStyleGroups: ReadonlyArray<{
  label: string
  styles: ReadonlyArray<{ label: string; traits?: string }>
}> = [
  ...styleGroups,
  { label: '其他文风', styles: otherStyles.map((label) => ({ label })) },
]

export const moreStyles = moreStyleGroups.flatMap(({ styles }) => styles)

export const copyLengths: { value: CopyLength; label: string; description: string }[] = [
  { value: 'short', label: '短篇', description: '约 100 字，适合快速整活。' },
  { value: 'medium', label: '中篇', description: '约 200 字。' },
  { value: 'long', label: '长篇', description: '约 350～500 字，适合完整的故事铺垫与反转。' },
]

export interface Recommendation {
  label: string
  inspiration: string
  style: string
  featured?: boolean
}

export const recommendationBatches: Recommendation[][] = [
  [
    {
      label: '期末周 + 校园 + 悬疑',
      inspiration: '期末周的校园里，图书馆关门后总有人翻开那本空白的笔记。',
      style: '悬疑推理',
      featured: true,
    },
    {
      label: '原神 + 异世界 + 热血',
      inspiration: '我在赶作业时误入异世界，回家的线索藏在一份每日委托里。',
      style: '热血',
    },
    {
      label: '室友 + 日常 + 荒诞喜剧',
      inspiration: '室友宣布，宿舍里最后一包泡面必须经过公开竞选才能打开。',
      style: '荒诞喜剧',
    },
    {
      label: 'MBTI + 职场 + 黑色幽默',
      inspiration: '公司开始按 MBTI 分配工位，我被派去和打印机搭班。',
      style: '黑色幽默',
    },
  ],
  [
    {
      label: '早高峰 + 地铁 + 科幻',
      inspiration: '早高峰的地铁连续三天停在同一站，只有我记得前两天。',
      style: '科幻',
    },
    {
      label: '追剧 + 预告 + 纯爱',
      inspiration: '我们每周一起猜新剧的结局，某天的预告里却出现了我们两个。',
      style: '纯爱',
    },
    {
      label: '考试 + 许愿 + 童话',
      inspiration: '考前许愿太多，负责收集愿望的精灵要求我现场补填申请表。',
      style: '童话',
    },
    {
      label: '摸鱼 + 群聊 + 伪纪录片',
      inspiration: '公司群里，那位永远在输入却从不发言的人被同事拍成了纪录片。',
      style: '伪纪录片',
    },
  ],
  [
    {
      label: '猫猫 + 快递柜 + 怪谈',
      inspiration: '楼下的猫每天守着同一个快递柜，直到我的取件码变成了它的生日。',
      style: '都市怪谈',
    },
    {
      label: '像素游戏 + 存档 + 游戏日志',
      inspiration: '一个老存档突然更新了，里面的角色请我回来接着做没做完的任务。',
      style: '游戏日志',
    },
    {
      label: '弹幕 + 直播 + 新闻报道',
      inspiration: '一位主播下播后，弹幕开始认真播报他家冰箱里的现场情况。',
      style: '新闻报道',
    },
    {
      label: '剪头发 + 老街 + 武侠',
      inspiration: '老街的理发师剪出了江湖失传的发型，各路门派赶来排号。',
      style: '武侠',
    },
  ],
]
