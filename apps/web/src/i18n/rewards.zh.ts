// zh part of rewards.ts (loaded with the reward card, Progress and Settings only, UI_SPEC §10).
import type { RewardsKey } from './rewards';

export const rewardsZh: Record<RewardsKey, string> = {
  'week.title': '本周',
  'week.label': '本周：已练习 {done} 天，目标 {goal} 天',
  'week.progress': '{done} / {goal} 天',
  'week.reached': '本周目标已达成，真棒。',
  'week.change': '更改每周目标',
  'week.offer.title': '每周练习几天比较合适？',
  'week.offer.body': '选择一个每周目标，而不是每日目标。练习的每一天都算数；每周从周一重新开始。',
  'week.offer.keep': '保持每周 {n} 天',
  'week.option': '{n} 天',
  'week.settingTitle': '每周目标',
  'week.settingHelp': '你希望每周练习几天。每周从周一重新开始。',
  'week.saved': '每周目标：{n} 天',
  'celebrate.known': '已真正掌握 {n} 个',
  'celebrate.knownBody': '你在相隔至少一周的两天里，用不同的句子回忆起了 {n} 个词语和语法点，并在新句子中用过它们。这是真正的掌握。',
  'celebrate.met': '已认识前 {n} 个',
  'celebrate.metBody': '你已经认识了 {n} 个词语和语法点，它们正在走向掌握。',
  'celebrate.week': '本周目标已达成',
  'celebrate.weekBody': '本周练习了 {done} 天，正如计划。',
  'celebrate.ok': '好的，谢谢',
  'badges.title': '里程碑',
  'badges.empty': '认识 10 个词语和语法点时，你会得到第一个里程碑。',
  'badges.known': '已掌握 {n}',
  'badges.met': '已认识 {n}',
  'badges.help': '“已掌握”遵循上面的诚实掌握规则；“已认识”包括你开始学习的一切。里程碑一旦达成就会保留。',
};
