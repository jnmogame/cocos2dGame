
type 首页__组件_首页_菜单层_com =
	|"组件_首页_底菜单"|"组件_首页_底菜单.按钮_商店"|"组件_首页_底菜单.按钮_商店.icon"|"组件_首页_底菜单.按钮_商店.icon_lock"|"组件_首页_底菜单.按钮_商店.红点"|"组件_首页_底菜单.按钮_商店.红点.icon"|"组件_首页_底菜单.按钮_商店.红点.title"|"组件_首页_底菜单.按钮_角色"|"组件_首页_底菜单.按钮_角色.icon"|"组件_首页_底菜单.按钮_角色.icon_lock"|"组件_首页_底菜单.按钮_角色.红点"|"组件_首页_底菜单.按钮_角色.红点.icon"|"组件_首页_底菜单.按钮_角色.红点.title"|"组件_首页_底菜单.按钮_战斗"|"组件_首页_底菜单.按钮_战斗.icon"|"组件_首页_底菜单.按钮_战斗.icon_lock"|"组件_首页_底菜单.按钮_战斗.红点"|"组件_首页_底菜单.按钮_战斗.红点.icon"|"组件_首页_底菜单.按钮_战斗.红点.title"|"组件_首页_底菜单.按钮_主城"|"组件_首页_底菜单.按钮_主城.icon"|"组件_首页_底菜单.按钮_主城.icon_lock"|"组件_首页_底菜单.按钮_主城.红点"|"组件_首页_底菜单.按钮_主城.红点.icon"|"组件_首页_底菜单.按钮_主城.红点.title"|"组件_首页_底菜单.按钮_秘境"|"组件_首页_底菜单.按钮_秘境.icon"|"组件_首页_底菜单.按钮_秘境.icon_lock"|"组件_首页_底菜单.按钮_秘境.红点"|"组件_首页_底菜单.按钮_秘境.红点.icon"|"组件_首页_底菜单.按钮_秘境.红点.title"

interface 首页__组件_首页_菜单层
{
	com:首页__组件_首页_菜单层_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 首页__组件_首页_底部按钮选中_特效_trans =
	|"t0"
interface 首页__组件_首页_底部按钮选中_特效
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:首页__组件_首页_底部按钮选中_特效_trans
}
type 首页__组件_首页_底部战斗按钮选中_特效_trans =
	|"t0"
interface 首页__组件_首页_底部战斗按钮选中_特效
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:首页__组件_首页_底部战斗按钮选中_特效_trans
}
type 首页__组件_首页_底菜单_com =
	|"按钮_商店"|"按钮_商店.icon"|"按钮_商店.icon_lock"|"按钮_商店.红点"|"按钮_商店.红点.icon"|"按钮_商店.红点.title"
	|"按钮_角色"|"按钮_角色.icon"|"按钮_角色.icon_lock"|"按钮_角色.红点"|"按钮_角色.红点.icon"|"按钮_角色.红点.title"
	|"按钮_战斗"|"按钮_战斗.icon"|"按钮_战斗.icon_lock"|"按钮_战斗.红点"|"按钮_战斗.红点.icon"|"按钮_战斗.红点.title"
	|"按钮_主城"|"按钮_主城.icon"|"按钮_主城.icon_lock"|"按钮_主城.红点"|"按钮_主城.红点.icon"|"按钮_主城.红点.title"
	|"按钮_秘境"|"按钮_秘境.icon"|"按钮_秘境.icon_lock"|"按钮_秘境.红点"|"按钮_秘境.红点.icon"|"按钮_秘境.红点.title"

type 首页__组件_首页_底菜单_页面_ctrl =
	|"战斗"|"角色"|"主城"|"商店"|"秘境"
interface 首页__组件_首页_底菜单
{
	com:首页__组件_首页_底菜单_com
	ctrl:
	{
	"页面":首页__组件_首页_底菜单_页面_ctrl
	}
	trans:never
}
type 首页__组件_首页_主界面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"

interface 首页__组件_首页_主界面
{
	com:首页__组件_首页_主界面_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 首页__组件_资源栏_com =
	|"组件_通用_全面屏适配"
	|"组件_玩家信息"|"组件_玩家信息.icon"|"组件_玩家信息.文本_玩家等级"|"组件_玩家信息.文本_玩家名称"|"组件_玩家信息.文本_uid"
	|"组件_资源信息0"|"组件_资源信息0.icon"|"组件_资源信息0.文本_数值"|"组件_资源信息0.图片_增加"
	|"组件_资源信息1"|"组件_资源信息1.icon"|"组件_资源信息1.文本_数值"|"组件_资源信息1.图片_增加"
	|"组件_资源信息2"|"组件_资源信息2.icon"|"组件_资源信息2.文本_数值"|"组件_资源信息2.图片_增加"
	|"mid"

interface 首页__组件_资源栏
{
	com:首页__组件_资源栏_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 首页__组件_资源信息_com =
	|"icon"
	|"文本_数值"
	|"图片_增加"

interface 首页__组件_资源信息
{
	com:首页__组件_资源信息_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 首页__组件_玩家信息_com =
	|"icon"
	|"文本_玩家等级"
	|"文本_玩家名称"
	|"文本_uid"

interface 首页__组件_玩家信息
{
	com:首页__组件_玩家信息_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 首页__按钮_首页_菜单_com =
	|"icon"
	|"icon_lock"
	|"红点"|"红点.icon"|"红点.title"

type 首页__按钮_首页_菜单_是否解锁_ctrl =
	|"是"|"否"
type 首页__按钮_首页_菜单_类型_ctrl =
	|"商店"|"角色"|"战斗"|"主城"|"挑战"
type 首页__按钮_首页_菜单_button_ctrl =
	|"up"|"down"
interface 首页__按钮_首页_菜单
{
	com:首页__按钮_首页_菜单_com
	ctrl:
	{
	"是否解锁":首页__按钮_首页_菜单_是否解锁_ctrl
	"类型":首页__按钮_首页_菜单_类型_ctrl
	"button":首页__按钮_首页_菜单_button_ctrl
	}
	trans:never
}
type 首充礼包_新__组件_首充礼包_新_底板_com =
	|"panel_bg"

interface 首充礼包_新__组件_首充礼包_新_底板
{
	com:首充礼包_新__组件_首充礼包_新_底板_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 首充礼包_新__组件_首充礼包_新_奖励物品_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

interface 首充礼包_新__组件_首充礼包_新_奖励物品
{
	com:首充礼包_新__组件_首充礼包_新_奖励物品_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 首充礼包_新__组件_首充礼包_新_主界面_com =
	|"panel_bg"|"panel_bg.panel_bg"
	|"btn_close"
	|"6"
	|"30"
	|"角色图"
	|"btn_rank1"|"btn_rank1.title"|"btn_rank1.com_rd"|"btn_rank1.com_rd.icon"|"btn_rank1.com_rd.title"
	|"btn_rank2"|"btn_rank2.title"|"btn_rank2.com_rd"|"btn_rank2.com_rd.icon"|"btn_rank2.com_rd.title"
	|"btn_rank3"|"btn_rank3.title"|"btn_rank3.com_rd"|"btn_rank3.com_rd.icon"|"btn_rank3.com_rd.title"
	|"list_rewards"
	|"btn_go"|"btn_go.icon"|"btn_go.title"|"btn_go.com_rd"|"btn_go.com_rd.icon"|"btn_go.com_rd.title"
	|"btn_get"|"btn_get.icon"|"btn_get.title"|"btn_get.com_rd"|"btn_get.com_rd.icon"|"btn_get.com_rd.title"
	|"text_jindu"
	|"mid"

type 首充礼包_新__组件_首充礼包_新_主界面_档位_ctrl =
	|"1"|"2"|"3"
type 首充礼包_新__组件_首充礼包_新_主界面_状态_ctrl =
	|"不可领取"|"可领取"|"已领取"
interface 首充礼包_新__组件_首充礼包_新_主界面
{
	com:首充礼包_新__组件_首充礼包_新_主界面_com
	ctrl:
	{
	"档位":首充礼包_新__组件_首充礼包_新_主界面_档位_ctrl
	"状态":首充礼包_新__组件_首充礼包_新_主界面_状态_ctrl
	}
	trans:never
}
type 首充礼包_新__按钮_首充礼包_新_页签_com =
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 首充礼包_新__按钮_首充礼包_新_页签_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 首充礼包_新__按钮_首充礼包_新_页签
{
	com:首充礼包_新__按钮_首充礼包_新_页签_com
	ctrl:
	{
	"button":首充礼包_新__按钮_首充礼包_新_页签_button_ctrl
	}
	trans:never
}
type 首充礼包__组件_首充礼包_奖励item_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"text_desc"

type 首充礼包__组件_首充礼包_奖励item_已获得_ctrl =
	|"否"|"是"
interface 首充礼包__组件_首充礼包_奖励item
{
	com:首充礼包__组件_首充礼包_奖励item_com
	ctrl:
	{
	"已获得":首充礼包__组件_首充礼包_奖励item_已获得_ctrl
	}
	trans:never
}
type 首充礼包__组件_首充礼包_主界面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"bg"
	|"文本"
	|"按钮_关闭"
	|"list"
	|"btn_goto"|"btn_goto.icon"|"btn_goto.title"
	|"btn_get"|"btn_get.icon"|"btn_get.title"
	|"btn_buy"|"btn_buy.bg"|"btn_buy.icon"|"btn_buy.title"
	|"mid"

type 首充礼包__组件_首充礼包_主界面_状态_ctrl =
	|"未首充"|"可领取"|"已领取"|"可购买"|"已购买"|"全部购买"
interface 首充礼包__组件_首充礼包_主界面
{
	com:首充礼包__组件_首充礼包_主界面_com
	ctrl:
	{
	"状态":首充礼包__组件_首充礼包_主界面_状态_ctrl
	}
	trans:never
}
type 首充礼包__按钮_首充礼包_通用_com =
	|"icon"
	|"title"

interface 首充礼包__按钮_首充礼包_通用
{
	com:首充礼包__按钮_首充礼包_通用_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 首充礼包__按钮_首充礼包_购买_com =
	|"bg"
	|"icon"
	|"title"

interface 首充礼包__按钮_首充礼包_购买
{
	com:首充礼包__按钮_首充礼包_购买_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 领奖__组件_领奖_com =
	|"按钮_关闭"
	|"按钮_进入"|"按钮_进入.icon"|"按钮_进入.组件_红点"|"按钮_进入.组件_红点.icon"|"按钮_进入.组件_红点.title"|"按钮_进入.title"
	|"按钮_领奖"|"按钮_领奖.icon"|"按钮_领奖.组件_红点"|"按钮_领奖.组件_红点.icon"|"按钮_领奖.组件_红点.title"|"按钮_领奖.title"
	|"com_goods"|"com_goods.ui看效果用的"

type 领奖__组件_领奖_领奖_ctrl =
	|"否"|"是"
interface 领奖__组件_领奖
{
	com:领奖__组件_领奖_com
	ctrl:
	{
	"领奖":领奖__组件_领奖_领奖_ctrl
	}
	trans:never
}
type 限时活动__限时活动_道具_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 限时活动__限时活动_道具
{
	com:限时活动__限时活动_道具_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 限时活动__限时活动_组件_item_com =
	|"btn_buy"|"btn_buy.icon"|"btn_buy.title"
	|"list_reward"
	|"lb_name"
	|"lb_zk"
	|"lb_limit"

type 限时活动__限时活动_组件_item_折扣_ctrl =
	|"否"|"是"
type 限时活动__限时活动_组件_item_售罄_ctrl =
	|"否"|"是"
type 限时活动__限时活动_组件_item_已领取_ctrl =
	|"否"|"是"
interface 限时活动__限时活动_组件_item
{
	com:限时活动__限时活动_组件_item_com
	ctrl:
	{
	"折扣":限时活动__限时活动_组件_item_折扣_ctrl
	"售罄":限时活动__限时活动_组件_item_售罄_ctrl
	"已领取":限时活动__限时活动_组件_item_已领取_ctrl
	}
	trans:never
}
type 限时活动__限时活动_元旦_主界面_com =
	|"btn_close"
	|"list_page"
	|"list"
	|"title"
	|"lb_time"
	|"lb_desc"

interface 限时活动__限时活动_元旦_主界面
{
	com:限时活动__限时活动_元旦_主界面_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 限时活动__组件_限时活动_按钮_购买_com =
	|"icon"
	|"title"

type 限时活动__组件_限时活动_按钮_购买_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
type 限时活动__组件_限时活动_按钮_购买_状态_ctrl =
	|"前往"|"领取"|"购买"
interface 限时活动__组件_限时活动_按钮_购买
{
	com:限时活动__组件_限时活动_按钮_购买_com
	ctrl:
	{
	"button":限时活动__组件_限时活动_按钮_购买_button_ctrl
	"状态":限时活动__组件_限时活动_按钮_购买_状态_ctrl
	}
	trans:never
}
type 邮件__组件_邮件_邮件内容文本_com =
	|"title"

interface 邮件__组件_邮件_邮件内容文本
{
	com:邮件__组件_邮件_邮件内容文本_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 邮件__组件_邮件_邮件内容奖励item_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 邮件__组件_邮件_邮件内容奖励item
{
	com:邮件__组件_邮件_邮件内容奖励item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 邮件__组件_邮件_邮件内容_com =
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"文本_标题"
	|"list"
	|"文本_内容"
	|"列表_奖励列表"
	|"按钮_领取"|"按钮_领取.title"|"按钮_领取.com_rd"|"按钮_领取.com_rd.icon"|"按钮_领取.com_rd.title"

type 邮件__组件_邮件_邮件内容_奖励领取_ctrl =
	|"无"|"有"
type 邮件__组件_邮件_邮件内容_是否领取_ctrl =
	|"否"|"是"
type 邮件__组件_邮件_邮件内容_类型_ctrl =
	|"短文本"|"长文本"
interface 邮件__组件_邮件_邮件内容
{
	com:邮件__组件_邮件_邮件内容_com
	ctrl:
	{
	"奖励领取":邮件__组件_邮件_邮件内容_奖励领取_ctrl
	"是否领取":邮件__组件_邮件_邮件内容_是否领取_ctrl
	"类型":邮件__组件_邮件_邮件内容_类型_ctrl
	}
	trans:never
}
type 邮件__组件_邮件_主界面Item_com =
	|"文本_标题"
	|"文本_时间"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 邮件__组件_邮件_主界面Item_是否已读_ctrl =
	|"否"|"是"
interface 邮件__组件_邮件_主界面Item
{
	com:邮件__组件_邮件_主界面Item_com
	ctrl:
	{
	"是否已读":邮件__组件_邮件_主界面Item_是否已读_ctrl
	}
	trans:never
}
type 邮件__组件_邮件_主界面_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"列表_邮件信息"
	|"按钮_一键领取"|"按钮_一键领取.icon"|"按钮_一键领取.title"|"按钮_一键领取.com_rd"|"按钮_一键领取.com_rd.icon"|"按钮_一键领取.com_rd.title"
	|"文本_无邮件提示"
	|"文本_自动删除提示"

type 邮件__组件_邮件_主界面_邮件信息_ctrl =
	|"无"|"有"
interface 邮件__组件_邮件_主界面
{
	com:邮件__组件_邮件_主界面_com
	ctrl:
	{
	"邮件信息":邮件__组件_邮件_主界面_邮件信息_ctrl
	}
	trans:never
}
type 通关礼包__组件_通关礼包_宝石选择_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"组件_页签1"|"组件_页签1.title"
	|"组件_页签2"|"组件_页签2.title"
	|"组件_页签3"|"组件_页签3.title"
	|"组件_页签4"|"组件_页签4.title"
	|"组件_页签5"|"组件_页签5.title"
	|"组件_页签6"|"组件_页签6.title"
	|"list"
	|"按钮_确定"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"

interface 通关礼包__组件_通关礼包_宝石选择
{
	com:通关礼包__组件_通关礼包_宝石选择_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 通关礼包__组件_通关礼包_主界面_com =
	|"组件_页签1"|"组件_页签1.title"
	|"组件_页签2"|"组件_页签2.title"
	|"组件_页签3"|"组件_页签3.title"
	|"组件_页签4"|"组件_页签4.title"
	|"组件_页签5"|"组件_页签5.title"
	|"组件_页签6"|"组件_页签6.title"
	|"组件_页签7"|"组件_页签7.title"
	|"组件_页签8"|"组件_页签8.title"
	|"com_goods"|"com_goods.ui看效果用的"
	|"文本_属性"
	|"按钮_添加"
	|"按钮_关闭"
	|"按钮_购买"|"按钮_购买.title"|"按钮_购买.icon"
	|"文本_倒计时"

type 通关礼包__组件_通关礼包_主界面_已选择_ctrl =
	|"否"|"是"
type 通关礼包__组件_通关礼包_主界面_品质_ctrl =
	|"4"|"5"|"6"|"7"
type 通关礼包__组件_通关礼包_主界面_类型_ctrl =
	|"自选"|"随机"
interface 通关礼包__组件_通关礼包_主界面
{
	com:通关礼包__组件_通关礼包_主界面_com
	ctrl:
	{
	"已选择":通关礼包__组件_通关礼包_主界面_已选择_ctrl
	"品质":通关礼包__组件_通关礼包_主界面_品质_ctrl
	"类型":通关礼包__组件_通关礼包_主界面_类型_ctrl
	}
	trans:never
}
type 通关礼包__组件_礼包页签2_com =
	|"title"

type 通关礼包__组件_礼包页签2_选中_ctrl =
	|"否"|"是"
interface 通关礼包__组件_礼包页签2
{
	com:通关礼包__组件_礼包页签2_com
	ctrl:
	{
	"选中":通关礼包__组件_礼包页签2_选中_ctrl
	}
	trans:never
}
type 通关礼包__组件_礼包页签1_com =
	|"title"

type 通关礼包__组件_礼包页签1_选中_ctrl =
	|"否"|"是"
interface 通关礼包__组件_礼包页签1
{
	com:通关礼包__组件_礼包页签1_com
	ctrl:
	{
	"选中":通关礼包__组件_礼包页签1_选中_ctrl
	}
	trans:never
}
type 通关礼包__组件_礼包页签_com =
	|"title"

type 通关礼包__组件_礼包页签_选中_ctrl =
	|"否"|"是"
interface 通关礼包__组件_礼包页签
{
	com:通关礼包__组件_礼包页签_com
	ctrl:
	{
	"选中":通关礼包__组件_礼包页签_选中_ctrl
	}
	trans:never
}
type 通关礼包__组件_宝石页签_com =
	|"title"

type 通关礼包__组件_宝石页签_选中_ctrl =
	|"否"|"是"
interface 通关礼包__组件_宝石页签
{
	com:通关礼包__组件_宝石页签_com
	ctrl:
	{
	"选中":通关礼包__组件_宝石页签_选中_ctrl
	}
	trans:never
}
type 通关礼包__组件_宝石_项_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"文本_描述"
	|"按钮_勾选"|"按钮_勾选.icon"|"按钮_勾选.title"

interface 通关礼包__组件_宝石_项
{
	com:通关礼包__组件_宝石_项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 通关礼包__按钮_购买_com =
	|"title"
	|"icon"

interface 通关礼包__按钮_购买
{
	com:通关礼包__按钮_购买_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 通关礼包__按钮_添加_已选择_ctrl =
	|"否"|"是"
interface 通关礼包__按钮_添加
{
	com:never
	ctrl:
	{
	"已选择":通关礼包__按钮_添加_已选择_ctrl
	}
	trans:never
}
interface 连充豪礼__组件_连充豪礼_背景
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 连充豪礼__组件_连充豪礼_奖励物品_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

interface 连充豪礼__组件_连充豪礼_奖励物品
{
	com:连充豪礼__组件_连充豪礼_奖励物品_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 连充豪礼__组件_连充豪礼_主界面_com =
	|"panel_bg"
	|"btn_close"
	|"list_rewards"
	|"按钮_购买"|"按钮_购买.icon"|"按钮_购买.smallIcon"|"按钮_购买.title"|"按钮_购买.com_rd"|"按钮_购买.com_rd.icon"|"按钮_购买.com_rd.title"
	|"left"
	|"com_goods"|"com_goods.ui看效果用的"
	|"文本_累积次数"
	|"按钮_领取"|"按钮_领取.icon"|"按钮_领取.smallIcon"|"按钮_领取.title"|"按钮_领取.com_rd"|"按钮_领取.com_rd.icon"|"按钮_领取.com_rd.title"
	|"right"
	|"mid"

type 连充豪礼__组件_连充豪礼_主界面_购买状态_ctrl =
	|"未购买"|"已购买"
type 连充豪礼__组件_连充豪礼_主界面_领取状态_ctrl =
	|"未领取"|"可领取"|"已领取"
interface 连充豪礼__组件_连充豪礼_主界面
{
	com:连充豪礼__组件_连充豪礼_主界面_com
	ctrl:
	{
	"购买状态":连充豪礼__组件_连充豪礼_主界面_购买状态_ctrl
	"领取状态":连充豪礼__组件_连充豪礼_主界面_领取状态_ctrl
	}
	trans:never
}
type 超值战令__组件_超值战令_激活战令提示_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"
	|"按钮_购买"|"按钮_购买.icon"|"按钮_购买.title"|"按钮_购买.com_rd"|"按钮_购买.com_rd.icon"|"按钮_购买.com_rd.title"

type 超值战令__组件_超值战令_激活战令提示_类型_ctrl =
	|"基础战令"|"豪华战令"
interface 超值战令__组件_超值战令_激活战令提示
{
	com:超值战令__组件_超值战令_激活战令提示_com
	ctrl:
	{
	"类型":超值战令__组件_超值战令_激活战令提示_类型_ctrl
	}
	trans:never
}
type 超值战令__组件_超值战令_com =
	|"bg"
	|"img_header"
	|"按钮_关闭"
	|"按钮_方案2"|"按钮_方案2.icon"|"按钮_方案2.title"
	|"按钮_方案1"|"按钮_方案1.icon"|"按钮_方案1.title"
	|"按钮_免费"|"按钮_免费.title"
	|"按钮_一键领取"|"按钮_一键领取.icon"|"按钮_一键领取.title"|"按钮_一键领取.com_rd"|"按钮_一键领取.com_rd.icon"|"按钮_一键领取.com_rd.title"
	|"按钮_重置奖励"|"按钮_重置奖励.icon"|"按钮_重置奖励.title"|"按钮_重置奖励.com_rd"|"按钮_重置奖励.com_rd.icon"|"按钮_重置奖励.com_rd.title"
	|"体力消耗_进度"|"体力消耗_进度.bar"|"体力消耗_进度.title"
	|"list"
	|"文本_倒计时"

type 超值战令__组件_超值战令_满级_ctrl =
	|"否"|"是"
interface 超值战令__组件_超值战令
{
	com:超值战令__组件_超值战令_com
	ctrl:
	{
	"满级":超值战令__组件_超值战令_满级_ctrl
	}
	trans:never
}
type 超值战令__组件_战令激活_奖励Item_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 超值战令__组件_战令激活_奖励Item
{
	com:超值战令__组件_战令激活_奖励Item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 超值战令__组件_战令_项Item_com =
	|"com_goods"|"com_goods.ui看效果用的"

type 超值战令__组件_战令_项Item_状态_ctrl =
	|"未领取"|"已领取"
type 超值战令__组件_战令_项Item_遮罩_ctrl =
	|"否"|"是"
type 超值战令__组件_战令_项Item_解锁_ctrl =
	|"是"|"否"
type 超值战令__组件_战令_项Item_红点_ctrl =
	|"否"|"是"
interface 超值战令__组件_战令_项Item
{
	com:超值战令__组件_战令_项Item_com
	ctrl:
	{
	"状态":超值战令__组件_战令_项Item_状态_ctrl
	"遮罩":超值战令__组件_战令_项Item_遮罩_ctrl
	"解锁":超值战令__组件_战令_项Item_解锁_ctrl
	"红点":超值战令__组件_战令_项Item_红点_ctrl
	}
	trans:never
}
type 超值战令__组件_战令_项_com =
	|"item0"|"item0.com_goods"|"item0.com_goods.ui看效果用的"
	|"item1"|"item1.com_goods"|"item1.com_goods.ui看效果用的"
	|"item2"|"item2.com_goods"|"item2.com_goods.ui看效果用的"
	|"文本_等级"

type 超值战令__组件_战令_项_上_ctrl =
	|"否"|"是"
type 超值战令__组件_战令_项_下_ctrl =
	|"否"|"是"
type 超值战令__组件_战令_项_头_ctrl =
	|"否"|"是"
type 超值战令__组件_战令_项_尾_ctrl =
	|"否"|"是"
type 超值战令__组件_战令_项_解锁_ctrl =
	|"否"|"是"
interface 超值战令__组件_战令_项
{
	com:超值战令__组件_战令_项_com
	ctrl:
	{
	"上":超值战令__组件_战令_项_上_ctrl
	"下":超值战令__组件_战令_项_下_ctrl
	"头":超值战令__组件_战令_项_头_ctrl
	"尾":超值战令__组件_战令_项_尾_ctrl
	"解锁":超值战令__组件_战令_项_解锁_ctrl
	}
	trans:never
}
type 超值战令__按钮_购买_免费_com =
	|"title"

type 超值战令__按钮_购买_免费_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 超值战令__按钮_购买_免费
{
	com:超值战令__按钮_购买_免费_com
	ctrl:
	{
	"button":超值战令__按钮_购买_免费_button_ctrl
	}
	trans:never
}
type 超值战令__按钮_购买_com =
	|"icon"
	|"title"

type 超值战令__按钮_购买_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 超值战令__按钮_购买
{
	com:超值战令__按钮_购买_com
	ctrl:
	{
	"button":超值战令__按钮_购买_button_ctrl
	}
	trans:never
}
type 购买体力__组件_购买体力_体力item_com =
	|"icon"
	|"text_name"
	|"text_num"
	|"text_count"
	|"btn_ad"|"btn_ad.icon"|"btn_ad.title"|"btn_ad.com_rd"|"btn_ad.com_rd.icon"|"btn_ad.com_rd.title"
	|"btn_buy"|"btn_buy.icon"|"btn_buy.title"|"btn_buy.com_rd"|"btn_buy.com_rd.icon"|"btn_buy.com_rd.title"
	|"text_cd"

type 购买体力__组件_购买体力_体力item_类型_ctrl =
	|"广告"|"购买"
type 购买体力__组件_购买体力_体力item_售空_ctrl =
	|"否"|"是"
type 购买体力__组件_购买体力_体力item_广告冷却_ctrl =
	|"否"|"是"
interface 购买体力__组件_购买体力_体力item
{
	com:购买体力__组件_购买体力_体力item_com
	ctrl:
	{
	"类型":购买体力__组件_购买体力_体力item_类型_ctrl
	"售空":购买体力__组件_购买体力_体力item_售空_ctrl
	"广告冷却":购买体力__组件_购买体力_体力item_广告冷却_ctrl
	}
	trans:never
}
type 购买体力__组件_购买体力_主界面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"
	|"text_time"
	|"mid"

type 购买体力__组件_购买体力_主界面_满体力_ctrl =
	|"否"|"是"
interface 购买体力__组件_购买体力_主界面
{
	com:购买体力__组件_购买体力_主界面_com
	ctrl:
	{
	"满体力":购买体力__组件_购买体力_主界面_满体力_ctrl
	}
	trans:never
}
type 设置__组件_设置_com =
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"按钮_开关_音效"
	|"按钮_开关_音乐"
	|"音效音量_滑动条"|"音效音量_滑动条.bar"|"音效音量_滑动条.grip"
	|"音乐音量_滑动条"|"音乐音量_滑动条.bar"|"音乐音量_滑动条.grip"
	|"文本_音量开关"
	|"文本_音乐音量"
	|"文本_音效开关"
	|"文本_音效音量"
	|"文本_音效音量_数值"
	|"文本_音乐音量_数值"
	|"文本_不知道啥"
	|"文本_公众号"
	|"文本_官方群"
	|"文本_邮箱"
	|"按钮_用户协议"|"按钮_用户协议.title"|"按钮_用户协议.com_rd"|"按钮_用户协议.com_rd.icon"|"按钮_用户协议.com_rd.title"
	|"按钮_隐私协议"|"按钮_隐私协议.title"|"按钮_隐私协议.com_rd"|"按钮_隐私协议.com_rd.icon"|"按钮_隐私协议.com_rd.title"
	|"按钮_注销角色"|"按钮_注销角色.title"|"按钮_注销角色.com_rd"|"按钮_注销角色.com_rd.icon"|"按钮_注销角色.com_rd.title"
	|"按钮_用户协议2"|"按钮_用户协议2.title"|"按钮_用户协议2.com_rd"|"按钮_用户协议2.com_rd.icon"|"按钮_用户协议2.com_rd.title"
	|"按钮_隐私协议2"|"按钮_隐私协议2.title"|"按钮_隐私协议2.com_rd"|"按钮_隐私协议2.com_rd.icon"|"按钮_隐私协议2.com_rd.title"
	|"组件_兑换码输入框"|"组件_兑换码输入框.兑换码"
	|"按钮_兑换码_兑奖"|"按钮_兑换码_兑奖.icon"|"按钮_兑换码_兑奖.title"|"按钮_兑换码_兑奖.com_rd"|"按钮_兑换码_兑奖.com_rd.icon"|"按钮_兑换码_兑奖.com_rd.title"
	|"btn_FaceBook"|"btn_FaceBook.title"
	|"btn_Google"|"btn_Google.title"
	|"btn_Apple"|"btn_Apple.title"
	|"btn_Customer"|"btn_Customer.title"

type 设置__组件_设置_显示绑定_ctrl =
	|"否"|"是"
type 设置__组件_设置_注销_ctrl =
	|"无"|"有"
type 设置__组件_设置_兑换码_ctrl =
	|"有"|"无"
interface 设置__组件_设置
{
	com:设置__组件_设置_com
	ctrl:
	{
	"显示绑定":设置__组件_设置_显示绑定_ctrl
	"注销":设置__组件_设置_注销_ctrl
	"兑换码":设置__组件_设置_兑换码_ctrl
	}
	trans:never
}
type 设置__组件_兑换码输入框_com =
	|"兑换码"

interface 设置__组件_兑换码输入框
{
	com:设置__组件_兑换码输入框_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 设置__滑动条_音量_滑块_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 设置__滑动条_音量_滑块
{
	com:never
	ctrl:
	{
	"button":设置__滑动条_音量_滑块_button_ctrl
	}
	trans:never
}
type 设置__滑动条_音量_com =
	|"bar"
	|"grip"

interface 设置__滑动条_音量
{
	com:设置__滑动条_音量_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 设置__按钮_绑定_苹果_com =
	|"title"

type 设置__按钮_绑定_苹果_已绑定_ctrl =
	|"否"|"是"
type 设置__按钮_绑定_苹果_类型_ctrl =
	|"FaceBook"|"Google"|"Apple"|"Customer"
interface 设置__按钮_绑定_苹果
{
	com:设置__按钮_绑定_苹果_com
	ctrl:
	{
	"已绑定":设置__按钮_绑定_苹果_已绑定_ctrl
	"类型":设置__按钮_绑定_苹果_类型_ctrl
	}
	trans:never
}
type 设置__按钮_绑定_com =
	|"title"

type 设置__按钮_绑定_已绑定_ctrl =
	|"否"|"是"
type 设置__按钮_绑定_类型_ctrl =
	|"FaceBook"|"Google"|"Apple"|"Customer"
interface 设置__按钮_绑定
{
	com:设置__按钮_绑定_com
	ctrl:
	{
	"已绑定":设置__按钮_绑定_已绑定_ctrl
	"类型":设置__按钮_绑定_类型_ctrl
	}
	trans:never
}
type 设置__按钮_声音_开关_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 设置__按钮_声音_开关
{
	com:never
	ctrl:
	{
	"button":设置__按钮_声音_开关_button_ctrl
	}
	trans:never
}
type 获得奖励__组件_获得奖励_界面2_com =
	|"com_float"
	|"list"
	|"btn_cancel"|"btn_cancel.icon"|"btn_cancel.title"|"btn_cancel.com_rd"|"btn_cancel.com_rd.icon"|"btn_cancel.com_rd.title"
	|"btn_certain"|"btn_certain.icon"|"btn_certain.title"|"btn_certain.com_rd"|"btn_certain.com_rd.icon"|"btn_certain.com_rd.title"

type 获得奖励__组件_获得奖励_界面2_按钮个数_ctrl =
	|"0个"|"1个"|"2个"
type 获得奖励__组件_获得奖励_界面2_trans =
	|"t0"
interface 获得奖励__组件_获得奖励_界面2
{
	com:获得奖励__组件_获得奖励_界面2_com
	ctrl:
	{
	"按钮个数":获得奖励__组件_获得奖励_界面2_按钮个数_ctrl
	}
	trans:获得奖励__组件_获得奖励_界面2_trans
}
type 获得奖励__组件_获得奖励_com =
	|"com_float"
	|"list"

type 获得奖励__组件_获得奖励_trans =
	|"t0"
interface 获得奖励__组件_获得奖励
{
	com:获得奖励__组件_获得奖励_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:获得奖励__组件_获得奖励_trans
}
type 获得奖励__列表_奖励列表Item_com =
	|"com_goods"|"com_goods.ui看效果用的"

type 获得奖励__列表_奖励列表Item_trans =
	|"t0"
interface 获得奖励__列表_奖励列表Item
{
	com:获得奖励__列表_奖励列表Item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:获得奖励__列表_奖励列表Item_trans
}
type 章节基金__进度条_章节基金_com =
	|"bar"

interface 章节基金__进度条_章节基金
{
	com:章节基金__进度条_章节基金_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 章节基金__组件_页签_com =
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 章节基金__组件_页签_选中_ctrl =
	|"否"|"是"
interface 章节基金__组件_页签
{
	com:章节基金__组件_页签_com
	ctrl:
	{
	"选中":章节基金__组件_页签_选中_ctrl
	}
	trans:never
}
type 章节基金__组件_章节基金_项_com =
	|"组件_进度条"|"组件_进度条.bar"
	|"组件_奖励1"|"组件_奖励1.com_goods"|"组件_奖励1.com_goods.ui看效果用的"
	|"组件_奖励2"|"组件_奖励2.com_goods"|"组件_奖励2.com_goods.ui看效果用的"
	|"组件_奖励3"|"组件_奖励3.com_goods"|"组件_奖励3.com_goods.ui看效果用的"
	|"文本_关数"

type 章节基金__组件_章节基金_项_类型_ctrl =
	|"开头"|"中间"|"结尾"
interface 章节基金__组件_章节基金_项
{
	com:章节基金__组件_章节基金_项_com
	ctrl:
	{
	"类型":章节基金__组件_章节基金_项_类型_ctrl
	}
	trans:never
}
type 章节基金__组件_章节基金_激活提示_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"
	|"按钮_购买"|"按钮_购买.icon"|"按钮_购买.title"|"按钮_购买.com_rd"|"按钮_购买.com_rd.icon"|"按钮_购买.com_rd.title"
	|"按钮_充值"|"按钮_充值.icon"|"按钮_充值.title"|"按钮_充值.com_rd"|"按钮_充值.com_rd.icon"|"按钮_充值.com_rd.title"

type 章节基金__组件_章节基金_激活提示_充值_ctrl =
	|"否"|"是"
interface 章节基金__组件_章节基金_激活提示
{
	com:章节基金__组件_章节基金_激活提示_com
	ctrl:
	{
	"充值":章节基金__组件_章节基金_激活提示_充值_ctrl
	}
	trans:never
}
type 章节基金__组件_章节基金_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"list_tab"
	|"list"
	|"组件_初级"|"组件_初级.icon"|"组件_初级.title"
	|"组件_高级"|"组件_高级.icon"|"组件_高级.title"
	|"按钮_一键领取"|"按钮_一键领取.icon"|"按钮_一键领取.title"|"按钮_一键领取.com_rd"|"按钮_一键领取.com_rd.icon"|"按钮_一键领取.com_rd.title"
	|"按钮_返回"|"按钮_返回.icon"|"按钮_返回.组件_红点"|"按钮_返回.组件_红点.icon"|"按钮_返回.组件_红点.title"|"按钮_返回.title"

type 章节基金__组件_章节基金_敬请期待_ctrl =
	|"否"|"是"
interface 章节基金__组件_章节基金
{
	com:章节基金__组件_章节基金_com
	ctrl:
	{
	"敬请期待":章节基金__组件_章节基金_敬请期待_ctrl
	}
	trans:never
}
type 章节基金__组件_基金激活_奖励Item_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 章节基金__组件_基金激活_奖励Item
{
	com:章节基金__组件_基金激活_奖励Item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 章节基金__组件_基金_奖励项_com =
	|"com_goods"|"com_goods.ui看效果用的"

type 章节基金__组件_基金_奖励项_状态_ctrl =
	|"未领取"|"已领取"
type 章节基金__组件_基金_奖励项_解锁_ctrl =
	|"是"|"否"
type 章节基金__组件_基金_奖励项_红点_ctrl =
	|"否"|"是"
type 章节基金__组件_基金_奖励项_遮罩_ctrl =
	|"否"|"是"
interface 章节基金__组件_基金_奖励项
{
	com:章节基金__组件_基金_奖励项_com
	ctrl:
	{
	"状态":章节基金__组件_基金_奖励项_状态_ctrl
	"解锁":章节基金__组件_基金_奖励项_解锁_ctrl
	"红点":章节基金__组件_基金_奖励项_红点_ctrl
	"遮罩":章节基金__组件_基金_奖励项_遮罩_ctrl
	}
	trans:never
}
type 章节基金__按钮_子页签_com =
	|"icon"
	|"title"

type 章节基金__按钮_子页签_图标_ctrl =
	|"无"|"有"
interface 章节基金__按钮_子页签
{
	com:章节基金__按钮_子页签_com
	ctrl:
	{
	"图标":章节基金__按钮_子页签_图标_ctrl
	}
	trans:never
}
type 礼包__组件_道具_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 礼包__组件_道具_已领取_ctrl =
	|"否"|"是"
type 礼包__组件_道具_是否选择_ctrl =
	|"否"|"是"
interface 礼包__组件_道具
{
	com:礼包__组件_道具_com
	ctrl:
	{
	"已领取":礼包__组件_道具_已领取_ctrl
	"是否选择":礼包__组件_道具_是否选择_ctrl
	}
	trans:never
}
type 礼包__组件_礼包_超值礼包页签_com =
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 礼包__组件_礼包_超值礼包页签_选中_ctrl =
	|"否"|"是"
interface 礼包__组件_礼包_超值礼包页签
{
	com:礼包__组件_礼包_超值礼包页签_com
	ctrl:
	{
	"选中":礼包__组件_礼包_超值礼包页签_选中_ctrl
	}
	trans:never
}
type 礼包__组件_礼包_超值礼包_累计礼包item_com =
	|"com_item"|"com_item.com_goods"|"com_item.com_goods.ui看效果用的"|"com_item.com_rd"|"com_item.com_rd.icon"|"com_item.com_rd.title"

type 礼包__组件_礼包_超值礼包_累计礼包item_天数_ctrl =
	|""|""|""|""|""
type 礼包__组件_礼包_超值礼包_累计礼包item_状态_ctrl =
	|"未达成"|"已达成"
interface 礼包__组件_礼包_超值礼包_累计礼包item
{
	com:礼包__组件_礼包_超值礼包_累计礼包item_com
	ctrl:
	{
	"天数":礼包__组件_礼包_超值礼包_累计礼包item_天数_ctrl
	"状态":礼包__组件_礼包_超值礼包_累计礼包item_状态_ctrl
	}
	trans:never
}
type 礼包__组件_礼包_超值礼包_累计礼包_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"lb_reward1"
	|"lb_reward2"
	|"lb_delay"
	|"item_day0"|"item_day0.com_item"|"item_day0.com_item.com_goods"|"item_day0.com_item.com_goods.ui看效果用的"|"item_day0.com_item.com_rd"|"item_day0.com_item.com_rd.icon"|"item_day0.com_item.com_rd.title"
	|"item_day1"|"item_day1.com_item"|"item_day1.com_item.com_goods"|"item_day1.com_item.com_goods.ui看效果用的"|"item_day1.com_item.com_rd"|"item_day1.com_item.com_rd.icon"|"item_day1.com_item.com_rd.title"
	|"item_day2"|"item_day2.com_item"|"item_day2.com_item.com_goods"|"item_day2.com_item.com_goods.ui看效果用的"|"item_day2.com_item.com_rd"|"item_day2.com_item.com_rd.icon"|"item_day2.com_item.com_rd.title"
	|"item_day3"|"item_day3.com_item"|"item_day3.com_item.com_goods"|"item_day3.com_item.com_goods.ui看效果用的"|"item_day3.com_item.com_rd"|"item_day3.com_item.com_rd.icon"|"item_day3.com_item.com_rd.title"
	|"item_day4"|"item_day4.com_item"|"item_day4.com_item.com_goods"|"item_day4.com_item.com_goods.ui看效果用的"|"item_day4.com_item.com_rd"|"item_day4.com_item.com_rd.icon"|"item_day4.com_item.com_rd.title"
	|"lb_day"
	|"list"
	|"btn_buy"|"btn_buy.icon"|"btn_buy.title"|"btn_buy.com_rd"|"btn_buy.com_rd.icon"|"btn_buy.com_rd.title"

type 礼包__组件_礼包_超值礼包_累计礼包_状态_ctrl =
	|"未达成"|"可领取"|"已领取"
interface 礼包__组件_礼包_超值礼包_累计礼包
{
	com:礼包__组件_礼包_超值礼包_累计礼包_com
	ctrl:
	{
	"状态":礼包__组件_礼包_超值礼包_累计礼包_状态_ctrl
	}
	trans:never
}
type 礼包__组件_礼包_超值礼包_普通礼包item_com =
	|"btn_buy"|"btn_buy.icon"|"btn_buy.title"|"btn_buy.com_rd"|"btn_buy.com_rd.icon"|"btn_buy.com_rd.title"
	|"btn_ad"|"btn_ad.icon"|"btn_ad.title"|"btn_ad.com_rd"|"btn_ad.com_rd.icon"|"btn_ad.com_rd.title"
	|"list"
	|"lb_title"
	|"lb_zk"

type 礼包__组件_礼包_超值礼包_普通礼包item_折扣_ctrl =
	|"否"|"是"
type 礼包__组件_礼包_超值礼包_普通礼包item_状态_ctrl =
	|"免费"|"广告"|"购买"|"售罄"
interface 礼包__组件_礼包_超值礼包_普通礼包item
{
	com:礼包__组件_礼包_超值礼包_普通礼包item_com
	ctrl:
	{
	"折扣":礼包__组件_礼包_超值礼包_普通礼包item_折扣_ctrl
	"状态":礼包__组件_礼包_超值礼包_普通礼包item_状态_ctrl
	}
	trans:never
}
type 礼包__组件_礼包_超值礼包_普通礼包_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"list_reward"

interface 礼包__组件_礼包_超值礼包_普通礼包
{
	com:礼包__组件_礼包_超值礼包_普通礼包_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 礼包__组件_礼包_超值礼包_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"list_page"

interface 礼包__组件_礼包_超值礼包
{
	com:礼包__组件_礼包_超值礼包_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 礼包__组件_礼包_资源月卡_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"icon"
	|"文本_消耗"
	|"按钮_取消"|"按钮_取消.icon"|"按钮_取消.title"|"按钮_取消.com_rd"|"按钮_取消.com_rd.icon"|"按钮_取消.com_rd.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"

interface 礼包__组件_礼包_资源月卡
{
	com:礼包__组件_礼包_资源月卡_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 礼包__组件_礼包_特权月卡_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"icon"
	|"文本_消耗"
	|"按钮_取消"|"按钮_取消.icon"|"按钮_取消.title"|"按钮_取消.com_rd"|"按钮_取消.com_rd.icon"|"按钮_取消.com_rd.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"

interface 礼包__组件_礼包_特权月卡
{
	com:礼包__组件_礼包_特权月卡_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 礼包__组件_礼包_灵玉礼包item_com =
	|"title"
	|"icon"
	|"text_give"
	|"btn_buy"|"btn_buy.title"
	|"text_get"

type 礼包__组件_礼包_灵玉礼包item_首次购买_ctrl =
	|"否"|"是"
interface 礼包__组件_礼包_灵玉礼包item
{
	com:礼包__组件_礼包_灵玉礼包item_com
	ctrl:
	{
	"首次购买":礼包__组件_礼包_灵玉礼包item_首次购买_ctrl
	}
	trans:never
}
type 礼包__组件_礼包_灵玉礼包_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"list"

interface 礼包__组件_礼包_灵玉礼包
{
	com:礼包__组件_礼包_灵玉礼包_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 礼包__组件_礼包_月卡礼包item_com =
	|"bg"
	|"img_icon"
	|"lb_count"
	|"购买获得"
	|"list_desc"
	|"list_reward"
	|"每日奖励"
	|"btn_buy"|"btn_buy.title"|"btn_buy.icon"
	|"lb_time"

type 礼包__组件_礼包_月卡礼包item_类型_ctrl =
	|"普通月卡"|"至尊月卡"
type 礼包__组件_礼包_月卡礼包item_状态_ctrl =
	|"未购买"|"已购买"
interface 礼包__组件_礼包_月卡礼包item
{
	com:礼包__组件_礼包_月卡礼包item_com
	ctrl:
	{
	"类型":礼包__组件_礼包_月卡礼包item_类型_ctrl
	"状态":礼包__组件_礼包_月卡礼包item_状态_ctrl
	}
	trans:never
}
type 礼包__组件_礼包_月卡礼包_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"list"

interface 礼包__组件_礼包_月卡礼包
{
	com:礼包__组件_礼包_月卡礼包_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 礼包__组件_礼包_晶石礼包item_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"title"
	|"lb_title"
	|"btn_buy"|"btn_buy.title"|"btn_buy.icon"

type 礼包__组件_礼包_晶石礼包item_翻倍显示_ctrl =
	|"否"|"是"|"送"
interface 礼包__组件_礼包_晶石礼包item
{
	com:礼包__组件_礼包_晶石礼包item_com
	ctrl:
	{
	"翻倍显示":礼包__组件_礼包_晶石礼包item_翻倍显示_ctrl
	}
	trans:never
}
type 礼包__组件_礼包_晶石礼包_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"list"
	|"mid"

interface 礼包__组件_礼包_晶石礼包
{
	com:礼包__组件_礼包_晶石礼包_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 礼包__组件_礼包_主界面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"title"
	|"按钮_超值礼包"|"按钮_超值礼包.icon"|"按钮_超值礼包.com_rd"|"按钮_超值礼包.com_rd.icon"|"按钮_超值礼包.com_rd.title"
	|"按钮_豪华月卡"|"按钮_豪华月卡.icon"|"按钮_豪华月卡.com_rd"|"按钮_豪华月卡.com_rd.icon"|"按钮_豪华月卡.com_rd.title"
	|"按钮_晶石兑换"|"按钮_晶石兑换.icon"|"按钮_晶石兑换.com_rd"|"按钮_晶石兑换.com_rd.icon"|"按钮_晶石兑换.com_rd.title"
	|"按钮_灵玉直充"|"按钮_灵玉直充.icon"|"按钮_灵玉直充.com_rd"|"按钮_灵玉直充.com_rd.icon"|"按钮_灵玉直充.com_rd.title"
	|"btn_close"

type 礼包__组件_礼包_主界面_页签_ctrl =
	|"超值礼包"|"豪华月卡"|"晶石兑换"|"灵玉直充"
interface 礼包__组件_礼包_主界面
{
	com:礼包__组件_礼包_主界面_com
	ctrl:
	{
	"页签":礼包__组件_礼包_主界面_页签_ctrl
	}
	trans:never
}
type 礼包__组件_月卡描述_item_com =
	|"title"

type 礼包__组件_月卡描述_item_类型_ctrl =
	|"一段"|"两段"
interface 礼包__组件_月卡描述_item
{
	com:礼包__组件_月卡描述_item_com
	ctrl:
	{
	"类型":礼包__组件_月卡描述_item_类型_ctrl
	}
	trans:never
}
type 礼包__按钮_页签_com =
	|"icon"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 礼包__按钮_页签_button_ctrl =
	|"up"|"down"
type 礼包__按钮_页签_页签_ctrl =
	|"超值礼包"|"豪华月卡"|"晶石兑换"|"灵玉直充"
interface 礼包__按钮_页签
{
	com:礼包__按钮_页签_com
	ctrl:
	{
	"button":礼包__按钮_页签_button_ctrl
	"页签":礼包__按钮_页签_页签_ctrl
	}
	trans:never
}
type 礼包__按钮_超值礼包购买_com =
	|"icon"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 礼包__按钮_超值礼包购买_button_ctrl =
	|"up"|"down"
type 礼包__按钮_超值礼包购买_免费_ctrl =
	|"是"|"否"
interface 礼包__按钮_超值礼包购买
{
	com:礼包__按钮_超值礼包购买_com
	ctrl:
	{
	"button":礼包__按钮_超值礼包购买_button_ctrl
	"免费":礼包__按钮_超值礼包购买_免费_ctrl
	}
	trans:never
}
type 礼包__按钮_灵玉_com =
	|"title"

type 礼包__按钮_灵玉_button_ctrl =
	|"up"|"down"
interface 礼包__按钮_灵玉
{
	com:礼包__按钮_灵玉_com
	ctrl:
	{
	"button":礼包__按钮_灵玉_button_ctrl
	}
	trans:never
}
type 礼包__按钮_晶石_com =
	|"title"
	|"icon"

type 礼包__按钮_晶石_button_ctrl =
	|"up"|"down"
interface 礼包__按钮_晶石
{
	com:礼包__按钮_晶石_com
	ctrl:
	{
	"button":礼包__按钮_晶石_button_ctrl
	}
	trans:never
}
type 礼包__按钮_关闭_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 礼包__按钮_关闭
{
	com:never
	ctrl:
	{
	"button":礼包__按钮_关闭_button_ctrl
	}
	trans:never
}
type 皮肤__组件_皮肤_项_com =
	|"icon"
	|"文本_名字"

type 皮肤__组件_皮肤_项_拥有_ctrl =
	|"否"|"是"
type 皮肤__组件_皮肤_项_使用中_ctrl =
	|"否"|"是"
type 皮肤__组件_皮肤_项_品质_ctrl =
	|"3"|"4"|"5"
interface 皮肤__组件_皮肤_项
{
	com:皮肤__组件_皮肤_项_com
	ctrl:
	{
	"拥有":皮肤__组件_皮肤_项_拥有_ctrl
	"使用中":皮肤__组件_皮肤_项_使用中_ctrl
	"品质":皮肤__组件_皮肤_项_品质_ctrl
	}
	trans:never
}
type 皮肤__组件_皮肤_详情_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"icon"
	|"文本_描述1"
	|"文本_描述2"
	|"文本_使用加成"
	|"文本_收集加成"
	|"文本_特殊效果"
	|"按钮_使用"|"按钮_使用.title"|"按钮_使用.com_rd"|"按钮_使用.com_rd.icon"|"按钮_使用.com_rd.title"
	|"按钮_使用中"|"按钮_使用中.title"|"按钮_使用中.com_rd"|"按钮_使用中.com_rd.icon"|"按钮_使用中.com_rd.title"

type 皮肤__组件_皮肤_详情_状态_ctrl =
	|"未拥有"|"未使用"|"使用中"
interface 皮肤__组件_皮肤_详情
{
	com:皮肤__组件_皮肤_详情_com
	ctrl:
	{
	"状态":皮肤__组件_皮肤_详情_状态_ctrl
	}
	trans:never
}
type 皮肤__组件_皮肤_加成总览_com =
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"list"

interface 皮肤__组件_皮肤_加成总览
{
	com:皮肤__组件_皮肤_加成总览_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 皮肤__组件_皮肤_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"
	|"按钮_加成总览"|"按钮_加成总览.title"|"按钮_加成总览.com_rd"|"按钮_加成总览.com_rd.icon"|"按钮_加成总览.com_rd.title"

interface 皮肤__组件_皮肤
{
	com:皮肤__组件_皮肤_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 皮肤__组件_加成_项_com =
	|"文本_加成"

interface 皮肤__组件_加成_项
{
	com:皮肤__组件_加成_项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 登录账号__组件_登录_账号信息_com =
	|"按钮_关闭"
	|"btn_register"|"btn_register.icon"|"btn_register.com_rd"|"btn_register.com_rd.icon"|"btn_register.com_rd.title"
	|"btn_login"|"btn_login.icon"|"btn_login.com_rd"|"btn_login.com_rd.icon"|"btn_login.com_rd.title"
	|"label_account"
	|"label_password"
	|"title"

interface 登录账号__组件_登录_账号信息
{
	com:登录账号__组件_登录_账号信息_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 登录账号__按钮_关闭_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 登录账号__按钮_关闭
{
	com:never
	ctrl:
	{
	"button":登录账号__按钮_关闭_button_ctrl
	}
	trans:never
}
type 登录_进度条__进度条_游戏加载2_com =
	|"bar"

interface 登录_进度条__进度条_游戏加载2
{
	com:登录_进度条__进度条_游戏加载2_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 登录_进度条__组件_登录_进度条_com =
	|"bg"|"bg.装载器_背景图"
	|"进度条_游戏加载"|"进度条_游戏加载.bar"
	|"文本_加载提示"
	|"文本_游戏加载"
	|"组_游戏加载进度条"
	|"文本_版号"
	|"按钮_适龄"
	|"按钮_修复"
	|"文本_版本号"

type 登录_进度条__组件_登录_进度条_显示版号_ctrl =
	|"否"|"是"
type 登录_进度条__组件_登录_进度条_修复_ctrl =
	|"否"|"是"
interface 登录_进度条__组件_登录_进度条
{
	com:登录_进度条__组件_登录_进度条_com
	ctrl:
	{
	"显示版号":登录_进度条__组件_登录_进度条_显示版号_ctrl
	"修复":登录_进度条__组件_登录_进度条_修复_ctrl
	}
	trans:never
}
type 登录_进度条__按钮_适龄_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 登录_进度条__按钮_适龄
{
	com:never
	ctrl:
	{
	"button":登录_进度条__按钮_适龄_button_ctrl
	}
	trans:never
}
type 登录_进度条__按钮_修复_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 登录_进度条__按钮_修复
{
	com:never
	ctrl:
	{
	"button":登录_进度条__按钮_修复_button_ctrl
	}
	trans:never
}
type 登录_公用包__组件_登录背景图_com =
	|"装载器_背景图"

interface 登录_公用包__组件_登录背景图
{
	com:登录_公用包__组件_登录背景图_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 登录__组件_空
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 登录__组件_登录_选服_项_com =
	|"文本_服务器"

type 登录__组件_登录_选服_项_新服_ctrl =
	|"否"|"是"
type 登录__组件_登录_选服_项_已创角_ctrl =
	|"否"|"是"
type 登录__组件_登录_选服_项_状态_ctrl =
	|"推荐"|"维护"|"爆满"
type 登录__组件_登录_选服_项_选中_ctrl =
	|"否"|"是"
interface 登录__组件_登录_选服_项
{
	com:登录__组件_登录_选服_项_com
	ctrl:
	{
	"新服":登录__组件_登录_选服_项_新服_ctrl
	"已创角":登录__组件_登录_选服_项_已创角_ctrl
	"状态":登录__组件_登录_选服_项_状态_ctrl
	"选中":登录__组件_登录_选服_项_选中_ctrl
	}
	trans:never
}
type 登录__组件_登录_选服_tab_com =
	|"text"

type 登录__组件_登录_选服_tab_选中_ctrl =
	|"否"|"是"
interface 登录__组件_登录_选服_tab
{
	com:登录__组件_登录_选服_tab_com
	ctrl:
	{
	"选中":登录__组件_登录_选服_tab_选中_ctrl
	}
	trans:never
}
type 登录__组件_登录_选服_com =
	|"btn_close"|"btn_close.icon"|"btn_close.组件_红点"|"btn_close.组件_红点.icon"|"btn_close.组件_红点.title"|"btn_close.title"
	|"list_tab"
	|"list"

interface 登录__组件_登录_选服
{
	com:登录__组件_登录_选服_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 登录__组件_登录_适龄弹窗_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"desc"

interface 登录__组件_登录_适龄弹窗
{
	com:登录__组件_登录_适龄弹窗_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 登录__组件_登录_账号找回_com =
	|"btn_FaceBook"|"btn_FaceBook.title"
	|"btn_Google"|"btn_Google.title"
	|"btn_Apple"|"btn_Apple.title"
	|"btn_close"

type 登录__组件_登录_账号找回_platform_ctrl =
	|"android"|"ios"
interface 登录__组件_登录_账号找回
{
	com:登录__组件_登录_账号找回_com
	ctrl:
	{
	"platform":登录__组件_登录_账号找回_platform_ctrl
	}
	trans:never
}
type 登录__组件_登录_用户协议弹窗_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"
	|"按钮_确定"|"按钮_确定.title"
	|"按钮_取消"|"按钮_取消.title"

type 登录__组件_登录_用户协议弹窗_同意按钮_ctrl =
	|"否"|"是"
interface 登录__组件_登录_用户协议弹窗
{
	com:登录__组件_登录_用户协议弹窗_com
	ctrl:
	{
	"同意按钮":登录__组件_登录_用户协议弹窗_同意按钮_ctrl
	}
	trans:never
}
type 登录__组件_登录_协议文本_com =
	|"title"

interface 登录__组件_登录_协议文本
{
	com:登录__组件_登录_协议文本_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 登录__组件_登录_主界面_com =
	|"背景"|"背景.装载器_背景图"
	|"按钮_适龄"
	|"按钮_开始游戏"|"按钮_开始游戏.icon"
	|"文本_用户协议"
	|"按钮_勾选"
	|"按钮_修复"
	|"按钮_公告"
	|"按钮_账号找回"
	|"按钮_选服"
	|"文本_服务器"
	|"登录信息"
	|"文本_版号"
	|"文本_加载中"
	|"文本_版本号"

type 登录__组件_登录_主界面_状态_ctrl =
	|"登录游戏"|"加载中"
type 登录__组件_登录_主界面_修复_ctrl =
	|"否"|"是"
type 登录__组件_登录_主界面_公告_ctrl =
	|"否"|"是"
type 登录__组件_登录_主界面_账号找回_ctrl =
	|"否"|"是"
type 登录__组件_登录_主界面_选服按钮_ctrl =
	|"有"|"无"
interface 登录__组件_登录_主界面
{
	com:登录__组件_登录_主界面_com
	ctrl:
	{
	"状态":登录__组件_登录_主界面_状态_ctrl
	"修复":登录__组件_登录_主界面_修复_ctrl
	"公告":登录__组件_登录_主界面_公告_ctrl
	"账号找回":登录__组件_登录_主界面_账号找回_ctrl
	"选服按钮":登录__组件_登录_主界面_选服按钮_ctrl
	}
	trans:never
}
type 登录__组件_公共弹窗_二级弹窗_com =
	|"按钮_关闭"
	|"title"

interface 登录__组件_公共弹窗_二级弹窗
{
	com:登录__组件_公共弹窗_二级弹窗_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 登录__按钮_选服_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 登录__按钮_选服
{
	com:never
	ctrl:
	{
	"button":登录__按钮_选服_button_ctrl
	}
	trans:never
}
type 登录__按钮_适龄_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 登录__按钮_适龄
{
	com:never
	ctrl:
	{
	"button":登录__按钮_适龄_button_ctrl
	}
	trans:never
}
type 登录__按钮_账号找回_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 登录__按钮_账号找回
{
	com:never
	ctrl:
	{
	"button":登录__按钮_账号找回_button_ctrl
	}
	trans:never
}
type 登录__按钮_白框_com =
	|"title"

type 登录__按钮_白框_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 登录__按钮_白框
{
	com:登录__按钮_白框_com
	ctrl:
	{
	"button":登录__按钮_白框_button_ctrl
	}
	trans:never
}
type 登录__按钮_找回_苹果_com =
	|"title"

type 登录__按钮_找回_苹果_类型_ctrl =
	|"FaceBook"|"Google"|"Apple"
interface 登录__按钮_找回_苹果
{
	com:登录__按钮_找回_苹果_com
	ctrl:
	{
	"类型":登录__按钮_找回_苹果_类型_ctrl
	}
	trans:never
}
type 登录__按钮_找回_com =
	|"title"

type 登录__按钮_找回_类型_ctrl =
	|"FaceBook"|"Google"|"Apple"
interface 登录__按钮_找回
{
	com:登录__按钮_找回_com
	ctrl:
	{
	"类型":登录__按钮_找回_类型_ctrl
	}
	trans:never
}
type 登录__按钮_开始游戏_com =
	|"icon"

type 登录__按钮_开始游戏_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 登录__按钮_开始游戏
{
	com:登录__按钮_开始游戏_com
	ctrl:
	{
	"button":登录__按钮_开始游戏_button_ctrl
	}
	trans:never
}
type 登录__按钮_勾选_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 登录__按钮_勾选
{
	com:never
	ctrl:
	{
	"button":登录__按钮_勾选_button_ctrl
	}
	trans:never
}
type 登录__按钮_关闭_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 登录__按钮_关闭
{
	com:never
	ctrl:
	{
	"button":登录__按钮_关闭_button_ctrl
	}
	trans:never
}
type 登录__按钮_公告_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 登录__按钮_公告
{
	com:never
	ctrl:
	{
	"button":登录__按钮_公告_button_ctrl
	}
	trans:never
}
type 登录__按钮_修复_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 登录__按钮_修复
{
	com:never
	ctrl:
	{
	"button":登录__按钮_修复_button_ctrl
	}
	trans:never
}
type 玩法提示__组件_玩法提示文本_com =
	|"title"

interface 玩法提示__组件_玩法提示文本
{
	com:玩法提示__组件_玩法提示文本_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 玩法提示__组件_玩法提示_com =
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"list"
	|"文本_描述"

type 玩法提示__组件_玩法提示_类型_ctrl =
	|"短文本"|"长文本"
type 玩法提示__组件_玩法提示_长框_ctrl =
	|"否"|"是"
interface 玩法提示__组件_玩法提示
{
	com:玩法提示__组件_玩法提示_com
	ctrl:
	{
	"类型":玩法提示__组件_玩法提示_类型_ctrl
	"长框":玩法提示__组件_玩法提示_长框_ctrl
	}
	trans:never
}
type 特效_红包__组件_特效_红包_01_trans =
	|"t0"
interface 特效_红包__组件_特效_红包_01
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:特效_红包__组件_特效_红包_01_trans
}
type 特效_红包__组件_特效_红包_trans =
	|"t0"
interface 特效_红包__组件_特效_红包
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:特效_红包__组件_特效_红包_trans
}
type 特效_灵宠召唤__组件_特效_灵宠召唤_02_trans =
	|"t0"
interface 特效_灵宠召唤__组件_特效_灵宠召唤_02
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:特效_灵宠召唤__组件_特效_灵宠召唤_02_trans
}
type 特效_灵宠召唤__组件_特效_灵宠召唤_01_trans =
	|"t0"
interface 特效_灵宠召唤__组件_特效_灵宠召唤_01
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:特效_灵宠召唤__组件_特效_灵宠召唤_01_trans
}
type 特效_无尽试炼__组件_特效_无尽试炼_随机宝石刷新_trans =
	|"t0"
interface 特效_无尽试炼__组件_特效_无尽试炼_随机宝石刷新
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:特效_无尽试炼__组件_特效_无尽试炼_随机宝石刷新_trans
}
type 特效_战斗_强敌来袭__特效_战斗_强敌来袭_01_trans =
	|"t0"
interface 特效_战斗_强敌来袭__特效_战斗_强敌来袭_01
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:特效_战斗_强敌来袭__特效_战斗_强敌来袭_01_trans
}
type 特效_战斗_强敌来袭__特效_战斗_强敌来袭_com =
	|"bg"

type 特效_战斗_强敌来袭__特效_战斗_强敌来袭_trans =
	|"t0"
interface 特效_战斗_强敌来袭__特效_战斗_强敌来袭
{
	com:特效_战斗_强敌来袭__特效_战斗_强敌来袭_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:特效_战斗_强敌来袭__特效_战斗_强敌来袭_trans
}
type 灵宠__组件_重置奖励_项_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 灵宠__组件_重置奖励_项
{
	com:灵宠__组件_重置奖励_项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 灵宠__组件_进阶消耗_项_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"icon_frame"
	|"组件_系别"
	|"进度条_消耗"|"进度条_消耗.bar"|"进度条_消耗.title"

type 灵宠__组件_进阶消耗_项_消耗类型_ctrl =
	|"本体"|"同系"
type 灵宠__组件_进阶消耗_项_品质_ctrl =
	|"白"|"绿"|"蓝"|"紫"|"橙"|"红"|"金"
interface 灵宠__组件_进阶消耗_项
{
	com:灵宠__组件_进阶消耗_项_com
	ctrl:
	{
	"消耗类型":灵宠__组件_进阶消耗_项_消耗类型_ctrl
	"品质":灵宠__组件_进阶消耗_项_品质_ctrl
	}
	trans:never
}
type 灵宠__组件_进阶技能_项_com =
	|"组件_技能图标"|"组件_技能图标.icon"
	|"文本_名字"
	|"文本_解锁条件"

interface 灵宠__组件_进阶技能_项
{
	com:灵宠__组件_进阶技能_项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 灵宠__组件_灵宠进阶_项_com =
	|"icon"
	|"文本_阶级"
	|"文本_名字"

interface 灵宠__组件_灵宠进阶_项
{
	com:灵宠__组件_灵宠进阶_项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 灵宠__组件_灵宠进阶_com =
	|"组件_灵宠1"|"组件_灵宠1.icon"|"组件_灵宠1.文本_阶级"|"组件_灵宠1.文本_名字"
	|"组件_灵宠2"|"组件_灵宠2.icon"|"组件_灵宠2.文本_阶级"|"组件_灵宠2.文本_名字"
	|"组件_技能1"|"组件_技能1.组件_技能图标"|"组件_技能1.组件_技能图标.icon"|"组件_技能1.文本_名字"|"组件_技能1.文本_解锁条件"
	|"组件_技能2"|"组件_技能2.组件_技能图标"|"组件_技能2.组件_技能图标.icon"|"组件_技能2.文本_名字"|"组件_技能2.文本_解锁条件"
	|"组件_技能3"|"组件_技能3.组件_技能图标"|"组件_技能3.组件_技能图标.icon"|"组件_技能3.文本_名字"|"组件_技能3.文本_解锁条件"
	|"组件_技能4"|"组件_技能4.组件_技能图标"|"组件_技能4.组件_技能图标.icon"|"组件_技能4.文本_名字"|"组件_技能4.文本_解锁条件"
	|"按钮_勾选"|"按钮_勾选.icon"|"按钮_勾选.title"
	|"按钮_进阶"|"按钮_进阶.icon"|"按钮_进阶.title"|"按钮_进阶.com_rd"|"按钮_进阶.com_rd.icon"|"按钮_进阶.com_rd.title"
	|"组件_消耗1"|"组件_消耗1.com_goods"|"组件_消耗1.com_goods.ui看效果用的"|"组件_消耗1.icon_frame"|"组件_消耗1.组件_系别"|"组件_消耗1.进度条_消耗"|"组件_消耗1.进度条_消耗.bar"|"组件_消耗1.进度条_消耗.title"
	|"组件_消耗2"|"组件_消耗2.com_goods"|"组件_消耗2.com_goods.ui看效果用的"|"组件_消耗2.icon_frame"|"组件_消耗2.组件_系别"|"组件_消耗2.进度条_消耗"|"组件_消耗2.进度条_消耗.bar"|"组件_消耗2.进度条_消耗.title"
	|"文本_攻击"
	|"文本_增加攻击"
	|"文本_特色"
	|"文本_继承百分比"
	|"文本_继承增加"
	|"文本_角色攻击"
	|"文本_角色攻击增加"
	|"文本_护盾"
	|"文本_护盾增加"

type 灵宠__组件_灵宠进阶_满阶_ctrl =
	|"否"|"是"
interface 灵宠__组件_灵宠进阶
{
	com:灵宠__组件_灵宠进阶_com
	ctrl:
	{
	"满阶":灵宠__组件_灵宠进阶_满阶_ctrl
	}
	trans:never
}
type 灵宠__组件_灵宠技能_项_com =
	|"icon"
	|"文本_解锁条件"

type 灵宠__组件_灵宠技能_项_技能_ctrl =
	|"无"|"有"
type 灵宠__组件_灵宠技能_项_解锁_ctrl =
	|"否"|"是"
interface 灵宠__组件_灵宠技能_项
{
	com:灵宠__组件_灵宠技能_项_com
	ctrl:
	{
	"技能":灵宠__组件_灵宠技能_项_技能_ctrl
	"解锁":灵宠__组件_灵宠技能_项_解锁_ctrl
	}
	trans:never
}
type 灵宠__组件_灵宠升级_com =
	|"icon"
	|"组件_技能1"|"组件_技能1.icon"|"组件_技能1.文本_解锁条件"
	|"组件_技能2"|"组件_技能2.icon"|"组件_技能2.文本_解锁条件"
	|"组件_技能3"|"组件_技能3.icon"|"组件_技能3.文本_解锁条件"
	|"组件_技能4"|"组件_技能4.icon"|"组件_技能4.文本_解锁条件"
	|"com_goods"|"com_goods.ui看效果用的"
	|"按钮_升级"|"按钮_升级.icon"|"按钮_升级.title"|"按钮_升级.com_rd"|"按钮_升级.com_rd.icon"|"按钮_升级.com_rd.title"
	|"进度条_消耗"|"进度条_消耗.bar"|"进度条_消耗.title"
	|"按钮_避战"
	|"按钮_出战"
	|"按钮_重置"
	|"文本_等级"
	|"文本_攻击"
	|"文本_特色"
	|"文本_继承百分比"
	|"文本_角色攻击"
	|"文本_护盾"
	|"文本_战力"
	|"文本_增加攻击"
	|"文本_角色攻击增加"
	|"文本_护盾增加"

type 灵宠__组件_灵宠升级_满级_ctrl =
	|"否"|"是"
type 灵宠__组件_灵宠升级_查看_ctrl =
	|"否"|"是"
interface 灵宠__组件_灵宠升级
{
	com:灵宠__组件_灵宠升级_com
	ctrl:
	{
	"满级":灵宠__组件_灵宠升级_满级_ctrl
	"查看":灵宠__组件_灵宠升级_查看_ctrl
	}
	trans:never
}
type 灵宠__组件_灵宠_项_com =
	|"icon"
	|"组件_系别"
	|"文本_名字"
	|"文本_等级"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 灵宠__组件_灵宠_项_品质_ctrl =
	|"白"|"绿"|"蓝"|"紫"|"橙"|"红"|"金"
type 灵宠__组件_灵宠_项_星级_ctrl =
	|"0"|"1"|"2"|"3"
type 灵宠__组件_灵宠_项_选中_ctrl =
	|"否"|"是"
type 灵宠__组件_灵宠_项_出战_ctrl =
	|"否"|"是"
interface 灵宠__组件_灵宠_项
{
	com:灵宠__组件_灵宠_项_com
	ctrl:
	{
	"品质":灵宠__组件_灵宠_项_品质_ctrl
	"星级":灵宠__组件_灵宠_项_星级_ctrl
	"选中":灵宠__组件_灵宠_项_选中_ctrl
	"出战":灵宠__组件_灵宠_项_出战_ctrl
	}
	trans:never
}
type 灵宠__组件_灵宠_重置_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"
	|"按钮_取消"|"按钮_取消.icon"|"按钮_取消.title"|"按钮_取消.com_rd"|"按钮_取消.com_rd.icon"|"按钮_取消.com_rd.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"

interface 灵宠__组件_灵宠_重置
{
	com:灵宠__组件_灵宠_重置_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 灵宠__组件_灵宠_进阶选择_com =
	|"list"
	|"按钮_关闭"
	|"按钮_取消"|"按钮_取消.icon"|"按钮_取消.title"|"按钮_取消.com_rd"|"按钮_取消.com_rd.icon"|"按钮_取消.com_rd.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"

interface 灵宠__组件_灵宠_进阶选择
{
	com:灵宠__组件_灵宠_进阶选择_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 灵宠__组件_灵宠_技能信息_com =
	|"文本_效果名称"
	|"文本_效果描述"
	|"modifyIcon"|"modifyIcon.icon"

interface 灵宠__组件_灵宠_技能信息
{
	com:灵宠__组件_灵宠_技能信息_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 灵宠__组件_灵宠_属性总览_com =
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"文本_上阵属性"
	|"文本_拥有属性"

interface 灵宠__组件_灵宠_属性总览
{
	com:灵宠__组件_灵宠_属性总览_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 灵宠__组件_灵宠_升级进阶_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"组件_升级"|"组件_升级.icon"|"组件_升级.组件_技能1"|"组件_升级.组件_技能1.icon"|"组件_升级.组件_技能1.文本_解锁条件"|"组件_升级.组件_技能2"|"组件_升级.组件_技能2.icon"|"组件_升级.组件_技能2.文本_解锁条件"|"组件_升级.组件_技能3"|"组件_升级.组件_技能3.icon"|"组件_升级.组件_技能3.文本_解锁条件"|"组件_升级.组件_技能4"|"组件_升级.组件_技能4.icon"|"组件_升级.组件_技能4.文本_解锁条件"|"组件_升级.com_goods"|"组件_升级.com_goods.ui看效果用的"|"组件_升级.按钮_升级"|"组件_升级.按钮_升级.icon"|"组件_升级.按钮_升级.title"|"组件_升级.按钮_升级.com_rd"|"组件_升级.按钮_升级.com_rd.icon"|"组件_升级.按钮_升级.com_rd.title"|"组件_升级.进度条_消耗"|"组件_升级.进度条_消耗.bar"|"组件_升级.进度条_消耗.title"|"组件_升级.按钮_避战"|"组件_升级.按钮_出战"|"组件_升级.按钮_重置"|"组件_升级.文本_等级"|"组件_升级.文本_攻击"|"组件_升级.文本_特色"|"组件_升级.文本_继承百分比"|"组件_升级.文本_角色攻击"|"组件_升级.文本_护盾"|"组件_升级.文本_战力"|"组件_升级.文本_增加攻击"|"组件_升级.文本_角色攻击增加"|"组件_升级.文本_护盾增加"
	|"组件_进阶"|"组件_进阶.组件_灵宠1"|"组件_进阶.组件_灵宠1.icon"|"组件_进阶.组件_灵宠1.文本_阶级"|"组件_进阶.组件_灵宠1.文本_名字"|"组件_进阶.组件_灵宠2"|"组件_进阶.组件_灵宠2.icon"|"组件_进阶.组件_灵宠2.文本_阶级"|"组件_进阶.组件_灵宠2.文本_名字"|"组件_进阶.组件_技能1"|"组件_进阶.组件_技能1.组件_技能图标"|"组件_进阶.组件_技能1.组件_技能图标.icon"|"组件_进阶.组件_技能1.文本_名字"|"组件_进阶.组件_技能1.文本_解锁条件"|"组件_进阶.组件_技能2"|"组件_进阶.组件_技能2.组件_技能图标"|"组件_进阶.组件_技能2.组件_技能图标.icon"|"组件_进阶.组件_技能2.文本_名字"|"组件_进阶.组件_技能2.文本_解锁条件"|"组件_进阶.组件_技能3"|"组件_进阶.组件_技能3.组件_技能图标"|"组件_进阶.组件_技能3.组件_技能图标.icon"|"组件_进阶.组件_技能3.文本_名字"|"组件_进阶.组件_技能3.文本_解锁条件"|"组件_进阶.组件_技能4"|"组件_进阶.组件_技能4.组件_技能图标"|"组件_进阶.组件_技能4.组件_技能图标.icon"|"组件_进阶.组件_技能4.文本_名字"|"组件_进阶.组件_技能4.文本_解锁条件"|"组件_进阶.按钮_勾选"|"组件_进阶.按钮_勾选.icon"|"组件_进阶.按钮_勾选.title"|"组件_进阶.按钮_进阶"|"组件_进阶.按钮_进阶.icon"|"组件_进阶.按钮_进阶.title"|"组件_进阶.按钮_进阶.com_rd"|"组件_进阶.按钮_进阶.com_rd.icon"|"组件_进阶.按钮_进阶.com_rd.title"|"组件_进阶.组件_消耗1"|"组件_进阶.组件_消耗1.com_goods"|"组件_进阶.组件_消耗1.com_goods.ui看效果用的"|"组件_进阶.组件_消耗1.icon_frame"|"组件_进阶.组件_消耗1.组件_系别"|"组件_进阶.组件_消耗1.进度条_消耗"|"组件_进阶.组件_消耗1.进度条_消耗.bar"|"组件_进阶.组件_消耗1.进度条_消耗.title"|"组件_进阶.组件_消耗2"|"组件_进阶.组件_消耗2.com_goods"|"组件_进阶.组件_消耗2.com_goods.ui看效果用的"|"组件_进阶.组件_消耗2.icon_frame"|"组件_进阶.组件_消耗2.组件_系别"|"组件_进阶.组件_消耗2.进度条_消耗"|"组件_进阶.组件_消耗2.进度条_消耗.bar"|"组件_进阶.组件_消耗2.进度条_消耗.title"|"组件_进阶.文本_攻击"|"组件_进阶.文本_增加攻击"|"组件_进阶.文本_特色"|"组件_进阶.文本_继承百分比"|"组件_进阶.文本_继承增加"|"组件_进阶.文本_角色攻击"|"组件_进阶.文本_角色攻击增加"|"组件_进阶.文本_护盾"|"组件_进阶.文本_护盾增加"
	|"页签_升级"|"页签_升级.title"|"页签_升级.com_rd"|"页签_升级.com_rd.icon"|"页签_升级.com_rd.title"
	|"页签_进阶"|"页签_进阶.title"|"页签_进阶.com_rd"|"页签_进阶.com_rd.icon"|"页签_进阶.com_rd.title"

type 灵宠__组件_灵宠_升级进阶_类型_ctrl =
	|"升级"|"进阶 "|"查看"
interface 灵宠__组件_灵宠_升级进阶
{
	com:灵宠__组件_灵宠_升级进阶_com
	ctrl:
	{
	"类型":灵宠__组件_灵宠_升级进阶_类型_ctrl
	}
	trans:never
}
type 灵宠__组件_灵宠_上阵_com =
	|"list"
	|"按钮_关闭"
	|"按钮_取消"|"按钮_取消.icon"|"按钮_取消.title"|"按钮_取消.com_rd"|"按钮_取消.com_rd.icon"|"按钮_取消.com_rd.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"

interface 灵宠__组件_灵宠_上阵
{
	com:灵宠__组件_灵宠_上阵_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 灵宠__组件_灵宠_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"icon"
	|"组件_技能1"|"组件_技能1.icon"|"组件_技能1.文本_解锁条件"
	|"组件_技能2"|"组件_技能2.icon"|"组件_技能2.文本_解锁条件"
	|"组件_技能3"|"组件_技能3.icon"|"组件_技能3.文本_解锁条件"
	|"组件_技能4"|"组件_技能4.icon"|"组件_技能4.文本_解锁条件"
	|"list"
	|"按钮_上阵"
	|"按钮_说明"
	|"按钮_召唤"|"按钮_召唤.icon"|"按钮_召唤.title"|"按钮_召唤.com_rd"|"按钮_召唤.com_rd.icon"|"按钮_召唤.com_rd.title"
	|"按钮_属性总览"|"按钮_属性总览.icon"|"按钮_属性总览.title"|"按钮_属性总览.com_rd"|"按钮_属性总览.com_rd.icon"|"按钮_属性总览.com_rd.title"
	|"按钮_一键进阶"|"按钮_一键进阶.icon"|"按钮_一键进阶.title"|"按钮_一键进阶.com_rd"|"按钮_一键进阶.com_rd.icon"|"按钮_一键进阶.com_rd.title"

type 灵宠__组件_灵宠_上阵_ctrl =
	|"否"|"是"
interface 灵宠__组件_灵宠
{
	com:灵宠__组件_灵宠_com
	ctrl:
	{
	"上阵":灵宠__组件_灵宠_上阵_ctrl
	}
	trans:never
}
type 灵宠__按钮_页签_com =
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 灵宠__按钮_页签_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 灵宠__按钮_页签
{
	com:灵宠__按钮_页签_com
	ctrl:
	{
	"button":灵宠__按钮_页签_button_ctrl
	}
	trans:never
}
interface 灵宠__按钮_重置
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 灵宠__按钮_避战
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 灵宠__按钮_出战
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 灵宠__按钮_上阵
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 游戏圈__组件_游戏圈_页签_com =
	|"icon"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 游戏圈__组件_游戏圈_页签_选中_ctrl =
	|"否"|"是"
interface 游戏圈__组件_游戏圈_页签
{
	com:游戏圈__组件_游戏圈_页签_com
	ctrl:
	{
	"选中":游戏圈__组件_游戏圈_页签_选中_ctrl
	}
	trans:never
}
type 游戏圈__组件_游戏圈_底板_com =
	|"icon"

interface 游戏圈__组件_游戏圈_底板
{
	com:游戏圈__组件_游戏圈_底板_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 游戏圈__组件_游戏圈_子页面玩家群_com =
	|"icon"
	|"mid"

type 游戏圈__组件_游戏圈_子页面玩家群_页签_ctrl =
	|"游戏圈"|"玩家群"|"公众号"
interface 游戏圈__组件_游戏圈_子页面玩家群
{
	com:游戏圈__组件_游戏圈_子页面玩家群_com
	ctrl:
	{
	"页签":游戏圈__组件_游戏圈_子页面玩家群_页签_ctrl
	}
	trans:never
}
type 游戏圈__组件_游戏圈_子页面游戏圈_首页_com =
	|"icon"

interface 游戏圈__组件_游戏圈_子页面游戏圈_首页
{
	com:游戏圈__组件_游戏圈_子页面游戏圈_首页_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 游戏圈__组件_游戏圈_子页面游戏圈_萌新_com =
	|"icon"
	|"list_rewards"
	|"btn_get"|"btn_get.icon"|"btn_get.title"|"btn_get.com_rd"|"btn_get.com_rd.icon"|"btn_get.com_rd.title"
	|"mid"

type 游戏圈__组件_游戏圈_子页面游戏圈_萌新_状态_ctrl =
	|"未领取"|"可领取"|"已领取"
interface 游戏圈__组件_游戏圈_子页面游戏圈_萌新
{
	com:游戏圈__组件_游戏圈_子页面游戏圈_萌新_com
	ctrl:
	{
	"状态":游戏圈__组件_游戏圈_子页面游戏圈_萌新_状态_ctrl
	}
	trans:never
}
type 游戏圈__组件_游戏圈_子页面游戏圈_com =
	|"list_tab"
	|"mid"

interface 游戏圈__组件_游戏圈_子页面游戏圈
{
	com:游戏圈__组件_游戏圈_子页面游戏圈_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 游戏圈__组件_游戏圈_子页面公众号_com =
	|"icon"
	|"mid"

interface 游戏圈__组件_游戏圈_子页面公众号
{
	com:游戏圈__组件_游戏圈_子页面公众号_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 游戏圈__组件_游戏圈_子页签_com =
	|"icon"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 游戏圈__组件_游戏圈_子页签_选中_ctrl =
	|"否"|"是"
interface 游戏圈__组件_游戏圈_子页签
{
	com:游戏圈__组件_游戏圈_子页签_com
	ctrl:
	{
	"选中":游戏圈__组件_游戏圈_子页签_选中_ctrl
	}
	trans:never
}
type 游戏圈__组件_游戏圈_奖励物品_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

interface 游戏圈__组件_游戏圈_奖励物品
{
	com:游戏圈__组件_游戏圈_奖励物品_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 游戏圈__组件_游戏圈_主界面_com =
	|"panel_bg"|"panel_bg.icon"
	|"list_tab"
	|"btn_close"
	|"按钮_游戏圈"
	|"mid"

type 游戏圈__组件_游戏圈_主界面_页签_ctrl =
	|"游戏圈"|"玩家群"|"公众号"
interface 游戏圈__组件_游戏圈_主界面
{
	com:游戏圈__组件_游戏圈_主界面_com
	ctrl:
	{
	"页签":游戏圈__组件_游戏圈_主界面_页签_ctrl
	}
	trans:never
}
type 游戏圈__组件_IOS_充值_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"icon"
	|"btn_close"

interface 游戏圈__组件_IOS_充值
{
	com:游戏圈__组件_IOS_充值_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 活动_皮肤礼包__组件_活动_皮肤礼包_主界面_com =
	|"icon"
	|"文本_名字"
	|"文本_剩余时间"
	|"文本_收集加成"|"文本_收集加成.title"
	|"收集加成"
	|"文本_使用加成"|"文本_使用加成.title"
	|"使用加成"
	|"com_item"|"com_item.ui看效果用的"
	|"按钮_购买"|"按钮_购买.icon"|"按钮_购买.smallIcon"|"按钮_购买.title"|"按钮_购买.com_rd"|"按钮_购买.com_rd.icon"|"按钮_购买.com_rd.title"
	|"btn_close"

type 活动_皮肤礼包__组件_活动_皮肤礼包_主界面_状态_ctrl =
	|"可购买"|"已购买"|"已拥有"
interface 活动_皮肤礼包__组件_活动_皮肤礼包_主界面
{
	com:活动_皮肤礼包__组件_活动_皮肤礼包_主界面_com
	ctrl:
	{
	"状态":活动_皮肤礼包__组件_活动_皮肤礼包_主界面_状态_ctrl
	}
	trans:never
}
type 活动__页签_com =
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 活动__页签_选中_ctrl =
	|"否"|"是"
interface 活动__页签
{
	com:活动__页签_com
	ctrl:
	{
	"选中":活动__页签_选中_ctrl
	}
	trans:never
}
type 活动__组件_活动列表_项_奖励Item_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 活动__组件_活动列表_项_奖励Item
{
	com:活动__组件_活动列表_项_奖励Item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 活动__组件_活动列表_项_com =
	|"文本_标题"
	|"list"
	|"按钮_领取"|"按钮_领取.title"|"按钮_领取.com_rd"|"按钮_领取.com_rd.icon"|"按钮_领取.com_rd.title"
	|"按钮_未完成"|"按钮_未完成.title"|"按钮_未完成.com_rd"|"按钮_未完成.com_rd.icon"|"按钮_未完成.com_rd.title"

type 活动__组件_活动列表_项_状态_ctrl =
	|"未完成"|"领取"|"已领取"
interface 活动__组件_活动列表_项
{
	com:活动__组件_活动列表_项_com
	ctrl:
	{
	"状态":活动__组件_活动列表_项_状态_ctrl
	}
	trans:never
}
type 活动__组件_活动_首页_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"

type 活动__组件_活动_首页_RadioGroup_ctrl =
	|"每日挑战"|"月卡特权"|"充值好礼"|"充值豪礼"
interface 活动__组件_活动_首页
{
	com:活动__组件_活动_首页_com
	ctrl:
	{
	"RadioGroup":活动__组件_活动_首页_RadioGroup_ctrl
	}
	trans:never
}
type 活动__组件_活动_豪礼_com =
	|"活动介绍"|"活动介绍.文本_活动时间"|"活动介绍.文本_活动内容"
	|"list"
	|"propgress"|"propgress.bar"
	|"btn_box1"|"btn_box1.com_rd"|"btn_box1.com_rd.icon"|"btn_box1.com_rd.title"
	|"btn_box2"|"btn_box2.com_rd"|"btn_box2.com_rd.icon"|"btn_box2.com_rd.title"
	|"lb_progress1"
	|"lb_progress2"
	|"com_goods_1"|"com_goods_1.ui看效果用的"
	|"com_goods_2"|"com_goods_2.ui看效果用的"

type 活动__组件_活动_豪礼_活动二_ctrl =
	|"未开启"|"开启"
interface 活动__组件_活动_豪礼
{
	com:活动__组件_活动_豪礼_com
	ctrl:
	{
	"活动二":活动__组件_活动_豪礼_活动二_ctrl
	}
	trans:never
}
type 活动__组件_活动_内容_com =
	|"活动介绍"|"活动介绍.文本_活动时间"|"活动介绍.文本_活动内容"
	|"list"

interface 活动__组件_活动_内容
{
	com:活动__组件_活动_内容_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 活动__组件_活动_介绍_com =
	|"文本_活动时间"
	|"文本_活动内容"

interface 活动__组件_活动_介绍
{
	com:活动__组件_活动_介绍_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 活动__组件_宝箱可领取_特效_trans =
	|"t0"
interface 活动__组件_宝箱可领取_特效
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:活动__组件_宝箱可领取_特效_trans
}
type 活动__ProgressBar1_com =
	|"bar"

interface 活动__ProgressBar1
{
	com:活动__ProgressBar1_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 活动__Button2_com =
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 活动__Button2_button_ctrl =
	|"up"|"down"
type 活动__Button2_状态_ctrl =
	|"未开启"|"已开启"
type 活动__Button2_可领取_ctrl =
	|"否"|"是"
interface 活动__Button2
{
	com:活动__Button2_com
	ctrl:
	{
	"button":活动__Button2_button_ctrl
	"状态":活动__Button2_状态_ctrl
	"可领取":活动__Button2_可领取_ctrl
	}
	trans:never
}
type 活动__Button1_com =
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 活动__Button1_button_ctrl =
	|"up"|"down"
type 活动__Button1_状态_ctrl =
	|"未开启"|"已开启"
type 活动__Button1_可领取_ctrl =
	|"否"|"是"
interface 活动__Button1
{
	com:活动__Button1_com
	ctrl:
	{
	"button":活动__Button1_button_ctrl
	"状态":活动__Button1_状态_ctrl
	"可领取":活动__Button1_可领取_ctrl
	}
	trans:never
}
type 每日签到__组件_每日签到_进度条_com =
	|"bar"

interface 每日签到__组件_每日签到_进度条
{
	com:每日签到__组件_每日签到_进度条_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 每日签到__组件_每日签到_签到项_com =
	|"com_item"|"com_item.ui看效果用的"

type 每日签到__组件_每日签到_签到项_天数_ctrl =
	|"1"|"2"|"3"|"4"|"5"|"6"|"7"
type 每日签到__组件_每日签到_签到项_状态_ctrl =
	|"不可领取"|"可领取"|"已领取"
interface 每日签到__组件_每日签到_签到项
{
	com:每日签到__组件_每日签到_签到项_com
	ctrl:
	{
	"天数":每日签到__组件_每日签到_签到项_天数_ctrl
	"状态":每日签到__组件_每日签到_签到项_状态_ctrl
	}
	trans:never
}
type 每日签到__组件_每日签到_宝箱_com =
	|"com_box"|"com_box.com_rd"|"com_box.com_rd.icon"|"com_box.com_rd.title"
	|"title"

interface 每日签到__组件_每日签到_宝箱
{
	com:每日签到__组件_每日签到_宝箱_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 每日签到__组件_每日签到_主界面_com =
	|"panel_bg"|"panel_bg.bg"
	|"com_day1"|"com_day1.com_item"|"com_day1.com_item.ui看效果用的"
	|"com_day2"|"com_day2.com_item"|"com_day2.com_item.ui看效果用的"
	|"com_day3"|"com_day3.com_item"|"com_day3.com_item.ui看效果用的"
	|"com_day4"|"com_day4.com_item"|"com_day4.com_item.ui看效果用的"
	|"com_day5"|"com_day5.com_item"|"com_day5.com_item.ui看效果用的"
	|"com_day6"|"com_day6.com_item"|"com_day6.com_item.ui看效果用的"
	|"com_day7"|"com_day7.com_item"|"com_day7.com_item.ui看效果用的"
	|"day"
	|"btn_close"
	|"累积天数"
	|"进度条_累计天数"|"进度条_累计天数.bar"
	|"文本_累计天数"
	|"com_box1"|"com_box1.com_box"|"com_box1.com_box.com_rd"|"com_box1.com_box.com_rd.icon"|"com_box1.com_box.com_rd.title"|"com_box1.title"
	|"com_box2"|"com_box2.com_box"|"com_box2.com_box.com_rd"|"com_box2.com_box.com_rd.icon"|"com_box2.com_box.com_rd.title"|"com_box2.title"
	|"com_box3"|"com_box3.com_box"|"com_box3.com_box.com_rd"|"com_box3.com_box.com_rd.icon"|"com_box3.com_box.com_rd.title"|"com_box3.title"
	|"com_box4"|"com_box4.com_box"|"com_box4.com_box.com_rd"|"com_box4.com_box.com_rd.icon"|"com_box4.com_box.com_rd.title"|"com_box4.title"
	|"box"
	|"mid"

interface 每日签到__组件_每日签到_主界面
{
	com:每日签到__组件_每日签到_主界面_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 每日签到__组_每日签到_底板_com =
	|"bg"

interface 每日签到__组_每日签到_底板
{
	com:每日签到__组_每日签到_底板_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 每日签到__特效_每日签到_可领取_trans =
	|"t0"
interface 每日签到__特效_每日签到_可领取
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:每日签到__特效_每日签到_可领取_trans
}
type 每日分享__组件_温馨提示_com =
	|"按钮_关闭"
	|"按钮_分享"

interface 每日分享__组件_温馨提示
{
	com:每日分享__组件_温馨提示_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 每日分享__组件_每日分享_提示_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"

interface 每日分享__组件_每日分享_提示
{
	com:每日分享__组件_每日分享_提示_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 每日分享__组件_每日分享_com =
	|"按钮_分享"|"按钮_分享.icon"|"按钮_分享.title"|"按钮_分享.com_rd"|"按钮_分享.com_rd.icon"|"按钮_分享.com_rd.title"
	|"按钮_关闭"
	|"list"

type 每日分享__组件_每日分享_状态_ctrl =
	|"分享"|"领取"
type 每日分享__组件_每日分享_微信_ctrl =
	|"否"|"是"
interface 每日分享__组件_每日分享
{
	com:每日分享__组件_每日分享_com
	ctrl:
	{
	"状态":每日分享__组件_每日分享_状态_ctrl
	"微信":每日分享__组件_每日分享_微信_ctrl
	}
	trans:never
}
type 每日分享__组件_分享奖励_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 每日分享__组件_分享奖励
{
	com:每日分享__组件_分享奖励_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 每日分享__按钮_关闭_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 每日分享__按钮_关闭
{
	com:never
	ctrl:
	{
	"button":每日分享__按钮_关闭_button_ctrl
	}
	trans:never
}
type 无尽试炼__组件_无尽试炼_装备项_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"组件_宝石"|"组件_宝石.com1"|"组件_宝石.com2"|"组件_宝石.com3"|"组件_宝石.com4"|"组件_宝石.com5"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

interface 无尽试炼__组件_无尽试炼_装备项
{
	com:无尽试炼__组件_无尽试炼_装备项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 无尽试炼__组件_无尽试炼_温馨提示_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"按钮_结束"|"按钮_结束.icon"|"按钮_结束.title"|"按钮_结束.com_rd"|"按钮_结束.com_rd.icon"|"按钮_结束.com_rd.title"
	|"按钮_退出"|"按钮_退出.icon"|"按钮_退出.title"|"按钮_退出.com_rd"|"按钮_退出.com_rd.icon"|"按钮_退出.com_rd.title"
	|"按钮_取消"|"按钮_取消.icon"|"按钮_取消.title"|"按钮_取消.com_rd"|"按钮_取消.com_rd.icon"|"按钮_取消.com_rd.title"
	|"按钮_继续"|"按钮_继续.icon"|"按钮_继续.title"|"按钮_继续.com_rd"|"按钮_继续.com_rd.icon"|"按钮_继续.com_rd.title"

type 无尽试炼__组件_无尽试炼_温馨提示_类型_ctrl =
	|"请求退出"|"退出提示"|"备战提示"
interface 无尽试炼__组件_无尽试炼_温馨提示
{
	com:无尽试炼__组件_无尽试炼_温馨提示_com
	ctrl:
	{
	"类型":无尽试炼__组件_无尽试炼_温馨提示_类型_ctrl
	}
	trans:never
}
type 无尽试炼__组件_无尽试炼_备战_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"iconHalf"
	|"equipType2"|"equipType2.com_goods"|"equipType2.com_goods.ui看效果用的"|"equipType2.组件_宝石"|"equipType2.组件_宝石.com1"|"equipType2.组件_宝石.com2"|"equipType2.组件_宝石.com3"|"equipType2.组件_宝石.com4"|"equipType2.组件_宝石.com5"|"equipType2.com_rd"|"equipType2.com_rd.icon"|"equipType2.com_rd.title"
	|"equipType6"|"equipType6.com_goods"|"equipType6.com_goods.ui看效果用的"|"equipType6.组件_宝石"|"equipType6.组件_宝石.com1"|"equipType6.组件_宝石.com2"|"equipType6.组件_宝石.com3"|"equipType6.组件_宝石.com4"|"equipType6.组件_宝石.com5"|"equipType6.com_rd"|"equipType6.com_rd.icon"|"equipType6.com_rd.title"
	|"equipType5"|"equipType5.com_goods"|"equipType5.com_goods.ui看效果用的"|"equipType5.组件_宝石"|"equipType5.组件_宝石.com1"|"equipType5.组件_宝石.com2"|"equipType5.组件_宝石.com3"|"equipType5.组件_宝石.com4"|"equipType5.组件_宝石.com5"|"equipType5.com_rd"|"equipType5.com_rd.icon"|"equipType5.com_rd.title"
	|"equipType3"|"equipType3.com_goods"|"equipType3.com_goods.ui看效果用的"|"equipType3.组件_宝石"|"equipType3.组件_宝石.com1"|"equipType3.组件_宝石.com2"|"equipType3.组件_宝石.com3"|"equipType3.组件_宝石.com4"|"equipType3.组件_宝石.com5"|"equipType3.com_rd"|"equipType3.com_rd.icon"|"equipType3.com_rd.title"
	|"equipType1"|"equipType1.com_goods"|"equipType1.com_goods.ui看效果用的"|"equipType1.组件_宝石"|"equipType1.组件_宝石.com1"|"equipType1.组件_宝石.com2"|"equipType1.组件_宝石.com3"|"equipType1.组件_宝石.com4"|"equipType1.组件_宝石.com5"|"equipType1.com_rd"|"equipType1.com_rd.icon"|"equipType1.com_rd.title"
	|"equipType4"|"equipType4.com_goods"|"equipType4.com_goods.ui看效果用的"|"equipType4.组件_宝石"|"equipType4.组件_宝石.com1"|"equipType4.组件_宝石.com2"|"equipType4.组件_宝石.com3"|"equipType4.组件_宝石.com4"|"equipType4.组件_宝石.com5"|"equipType4.com_rd"|"equipType4.com_rd.icon"|"equipType4.com_rd.title"
	|"按钮_属性预览"
	|"按钮_提示"
	|"按钮_左"|"按钮_左.icon"|"按钮_左.组件_红点"|"按钮_左.组件_红点.icon"|"按钮_左.组件_红点.title"|"按钮_左.title"
	|"按钮_右"|"按钮_右.icon"|"按钮_右.组件_红点"|"按钮_右.组件_红点.icon"|"按钮_右.组件_红点.title"|"按钮_右.title"
	|"按钮_保存"|"按钮_保存.title"|"按钮_保存.com_rd"|"按钮_保存.com_rd.icon"|"按钮_保存.com_rd.title"
	|"btn_ad"|"btn_ad.icon"|"btn_ad.smallIcon"|"btn_ad.title"|"btn_ad.com_rd"|"btn_ad.com_rd.icon"|"btn_ad.com_rd.title"
	|"list_gem"
	|"文本_战斗力"
	|"文本_广告次数"

interface 无尽试炼__组件_无尽试炼_备战
{
	com:无尽试炼__组件_无尽试炼_备战_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 无尽试炼__组件_无尽试炼_com =
	|"按钮_提示"
	|"按钮_备战"|"按钮_备战.icon"|"按钮_备战.组件_红点"|"按钮_备战.组件_红点.icon"|"按钮_备战.组件_红点.title"|"按钮_备战.title"
	|"按钮_排行榜"|"按钮_排行榜.icon"|"按钮_排行榜.组件_红点"|"按钮_排行榜.组件_红点.icon"|"按钮_排行榜.组件_红点.title"|"按钮_排行榜.title"
	|"按钮_返回"|"按钮_返回.icon"|"按钮_返回.title"|"按钮_返回.com_rd"|"按钮_返回.com_rd.icon"|"按钮_返回.com_rd.title"
	|"按钮_单人"|"按钮_单人.icon"|"按钮_单人.title"|"按钮_单人.com_rd"|"按钮_单人.com_rd.icon"|"按钮_单人.com_rd.title"
	|"按钮_邀请"|"按钮_邀请.icon"|"按钮_邀请.title"|"按钮_邀请.com_rd"|"按钮_邀请.com_rd.icon"|"按钮_邀请.com_rd.title"
	|"文本_倒计时"
	|"文本_最高波次"

interface 无尽试炼__组件_无尽试炼
{
	com:无尽试炼__组件_无尽试炼_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 无尽试炼__组件_宝石_项_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"文本_描述"

type 无尽试炼__组件_宝石_项_宝石_ctrl =
	|"无"|"有"
interface 无尽试炼__组件_宝石_项
{
	com:无尽试炼__组件_宝石_项_com
	ctrl:
	{
	"宝石":无尽试炼__组件_宝石_项_宝石_ctrl
	}
	trans:never
}
interface 无尽试炼__按钮_角色_属性预览
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 新年活动__组件_新年活动_选择奖励_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"
	|"按钮_确定"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"

interface 新年活动__组件_新年活动_选择奖励
{
	com:新年活动__组件_新年活动_选择奖励_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 新年活动__组件_新年活动_红包_com =
	|"按钮_提示"
	|"按钮_选择"|"按钮_选择.icon"|"按钮_选择.组件_红点"|"按钮_选择.组件_红点.icon"|"按钮_选择.组件_红点.title"|"按钮_选择.title"
	|"进度条_幸运值"|"进度条_幸运值.bar"|"进度条_幸运值.title"
	|"icon2"
	|"文本_幸运值"
	|"文本_消耗10"
	|"com_goods"|"com_goods.ui看效果用的"
	|"按钮_10"|"按钮_10.icon"|"按钮_10.title"|"按钮_10.com_rd"|"按钮_10.com_rd.icon"|"按钮_10.com_rd.title"
	|"effect"
	|"icon1"
	|"文本_消耗1"
	|"按钮_1"|"按钮_1.icon"|"按钮_1.title"|"按钮_1.com_rd"|"按钮_1.com_rd.icon"|"按钮_1.com_rd.title"
	|"btn_ad"|"btn_ad.icon"|"btn_ad.title"|"btn_ad.com_rd"|"btn_ad.com_rd.icon"|"btn_ad.com_rd.title"

type 新年活动__组件_新年活动_红包_足够1_ctrl =
	|"否"|"是"
type 新年活动__组件_新年活动_红包_足够10_ctrl =
	|"否"|"是"
type 新年活动__组件_新年活动_红包_已选择_ctrl =
	|"否"|"是"
type 新年活动__组件_新年活动_红包_抽卡中_ctrl =
	|"否"|"是"
type 新年活动__组件_新年活动_红包_广告_ctrl =
	|"无"|"有"
interface 新年活动__组件_新年活动_红包
{
	com:新年活动__组件_新年活动_红包_com
	ctrl:
	{
	"足够1":新年活动__组件_新年活动_红包_足够1_ctrl
	"足够10":新年活动__组件_新年活动_红包_足够10_ctrl
	"已选择":新年活动__组件_新年活动_红包_已选择_ctrl
	"抽卡中":新年活动__组件_新年活动_红包_抽卡中_ctrl
	"广告":新年活动__组件_新年活动_红包_广告_ctrl
	}
	trans:never
}
type 新年活动__组件_新年活动_com =
	|"list_page"
	|"list"
	|"组件_红包"|"组件_红包.按钮_提示"|"组件_红包.按钮_选择"|"组件_红包.按钮_选择.icon"|"组件_红包.按钮_选择.组件_红点"|"组件_红包.按钮_选择.组件_红点.icon"|"组件_红包.按钮_选择.组件_红点.title"|"组件_红包.按钮_选择.title"|"组件_红包.进度条_幸运值"|"组件_红包.进度条_幸运值.bar"|"组件_红包.进度条_幸运值.title"|"组件_红包.icon2"|"组件_红包.文本_幸运值"|"组件_红包.文本_消耗10"|"组件_红包.com_goods"|"组件_红包.com_goods.ui看效果用的"|"组件_红包.按钮_10"|"组件_红包.按钮_10.icon"|"组件_红包.按钮_10.title"|"组件_红包.按钮_10.com_rd"|"组件_红包.按钮_10.com_rd.icon"|"组件_红包.按钮_10.com_rd.title"|"组件_红包.effect"|"组件_红包.icon1"|"组件_红包.文本_消耗1"|"组件_红包.按钮_1"|"组件_红包.按钮_1.icon"|"组件_红包.按钮_1.title"|"组件_红包.按钮_1.com_rd"|"组件_红包.按钮_1.com_rd.icon"|"组件_红包.按钮_1.com_rd.title"|"组件_红包.btn_ad"|"组件_红包.btn_ad.icon"|"组件_红包.btn_ad.title"|"组件_红包.btn_ad.com_rd"|"组件_红包.btn_ad.com_rd.icon"|"组件_红包.btn_ad.com_rd.title"
	|"btn_close"
	|"文本_时间"
	|"文本_描述"

type 新年活动__组件_新年活动_类型_ctrl =
	|"登录"|"红包"|"礼包"|"累充"
interface 新年活动__组件_新年活动
{
	com:新年活动__组件_新年活动_com
	ctrl:
	{
	"类型":新年活动__组件_新年活动_类型_ctrl
	}
	trans:never
}
type 新年活动__组件_奖励_项_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"文本_剩余"

type 新年活动__组件_奖励_项_选中_ctrl =
	|"否"|"是"
interface 新年活动__组件_奖励_项
{
	com:新年活动__组件_奖励_项_com
	ctrl:
	{
	"选中":新年活动__组件_奖励_项_选中_ctrl
	}
	trans:never
}
type 新年活动__新年活动_道具_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 新年活动__新年活动_道具
{
	com:新年活动__新年活动_道具_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 新年活动__新年活动_组件_item_com =
	|"btn_buy"|"btn_buy.icon"|"btn_buy.title"
	|"list_reward"
	|"lb_name"
	|"lb_zk"
	|"lb_limit"

type 新年活动__新年活动_组件_item_折扣_ctrl =
	|"否"|"是"
type 新年活动__新年活动_组件_item_售罄_ctrl =
	|"否"|"是"
type 新年活动__新年活动_组件_item_已领取_ctrl =
	|"否"|"是"
interface 新年活动__新年活动_组件_item
{
	com:新年活动__新年活动_组件_item_com
	ctrl:
	{
	"折扣":新年活动__新年活动_组件_item_折扣_ctrl
	"售罄":新年活动__新年活动_组件_item_售罄_ctrl
	"已领取":新年活动__新年活动_组件_item_已领取_ctrl
	}
	trans:never
}
type 新年活动__按钮_购买_com =
	|"icon"
	|"title"

type 新年活动__按钮_购买_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
type 新年活动__按钮_购买_状态_ctrl =
	|"前往"|"领取"|"购买"
interface 新年活动__按钮_购买
{
	com:新年活动__按钮_购买_com
	ctrl:
	{
	"button":新年活动__按钮_购买_button_ctrl
	"状态":新年活动__按钮_购买_状态_ctrl
	}
	trans:never
}
type 提示_技能解锁__组件_解锁技能提示_特效_com =
	|"按钮_关闭"
	|"文本_名字"
	|"文本_描述"
	|"组件_图标"|"组件_图标.icon"
	|"组件_终点"

type 提示_技能解锁__组件_解锁技能提示_特效_关闭_ctrl =
	|"否"|"是"
type 提示_技能解锁__组件_解锁技能提示_特效_trans =
	|"t0"
interface 提示_技能解锁__组件_解锁技能提示_特效
{
	com:提示_技能解锁__组件_解锁技能提示_特效_com
	ctrl:
	{
	"关闭":提示_技能解锁__组件_解锁技能提示_特效_关闭_ctrl
	}
	trans:提示_技能解锁__组件_解锁技能提示_特效_trans
}
type 提示_技能解锁__组件_解锁技能提示_04_trans =
	|"t0"
interface 提示_技能解锁__组件_解锁技能提示_04
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:提示_技能解锁__组件_解锁技能提示_04_trans
}
type 提示_技能解锁__组件_解锁技能提示_03_trans =
	|"t0"
interface 提示_技能解锁__组件_解锁技能提示_03
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:提示_技能解锁__组件_解锁技能提示_03_trans
}
type 提示_技能解锁__组件_解锁技能提示_02_trans =
	|"t0"
interface 提示_技能解锁__组件_解锁技能提示_02
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:提示_技能解锁__组件_解锁技能提示_02_trans
}
type 提示_技能解锁__组件_解锁技能提示_01_trans =
	|"t0"
interface 提示_技能解锁__组件_解锁技能提示_01
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:提示_技能解锁__组件_解锁技能提示_01_trans
}
type 提示_技能解锁__组件_解锁技能提示_com =
	|"按钮_关闭"
	|"文本_名字"
	|"文本_描述"
	|"组件_图标"|"组件_图标.icon"
	|"组件_终点"

type 提示_技能解锁__组件_解锁技能提示_关闭_ctrl =
	|"否"|"是"
type 提示_技能解锁__组件_解锁技能提示_trans =
	|"t0"
interface 提示_技能解锁__组件_解锁技能提示
{
	com:提示_技能解锁__组件_解锁技能提示_com
	ctrl:
	{
	"关闭":提示_技能解锁__组件_解锁技能提示_关闭_ctrl
	}
	trans:提示_技能解锁__组件_解锁技能提示_trans
}
interface 提示_技能解锁__组件_空
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 提示_技能解锁__组件_图标_com =
	|"icon"

interface 提示_技能解锁__组件_图标
{
	com:提示_技能解锁__组件_图标_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 提示_技能解锁__按钮_空
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 排行榜__组件_排行榜_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"
	|"rlist"
	|"组件_自己_排名"|"组件_自己_排名.icon"|"组件_自己_排名.文本_玩家名字"|"组件_自己_排名.文本_内容"|"组件_自己_排名.文本_排名"

interface 排行榜__组件_排行榜
{
	com:排行榜__组件_排行榜_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 排行榜__组件_排名_项_com =
	|"icon"
	|"文本_玩家名字"
	|"文本_内容"
	|"文本_排名"

type 排行榜__组件_排名_项_排名_ctrl =
	|"第一"|"第二"|"第三"|"第四以及以上"
type 排行榜__组件_排名_项_自己_ctrl =
	|"否"|"是"
interface 排行榜__组件_排名_项
{
	com:排行榜__组件_排名_项_com
	ctrl:
	{
	"排名":排行榜__组件_排名_项_排名_ctrl
	"自己":排行榜__组件_排名_项_自己_ctrl
	}
	trans:never
}
type 技能升级成功弹窗__组件_技能升级成功_项_com =
	|"com_skillOld"|"com_skillOld.icon"
	|"text_levelOld"
	|"text_nameOld"
	|"com_skillNew"|"com_skillNew.icon"
	|"text_levelNew"
	|"text_nameNew"

interface 技能升级成功弹窗__组件_技能升级成功_项
{
	com:技能升级成功弹窗__组件_技能升级成功_项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 技能升级成功弹窗__组件_技能升级成功_主界面_com =
	|"list"

interface 技能升级成功弹窗__组件_技能升级成功_主界面
{
	com:技能升级成功弹窗__组件_技能升级成功_主界面_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 技能_闭关突破__组件_技能_进度条_com =
	|"bar"

interface 技能_闭关突破__组件_技能_进度条
{
	com:技能_闭关突破__组件_技能_进度条_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 技能_闭关突破__组件_技能_密研主界面_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"
	|"mid"
	|"组件_消耗"|"组件_消耗.icon"|"组件_消耗.title"
	|"按钮_视频领取"|"按钮_视频领取.icon"|"按钮_视频领取.title"|"按钮_视频领取.com_rd"|"按钮_视频领取.com_rd.icon"|"按钮_视频领取.com_rd.title"
	|"按钮_突破"|"按钮_突破.title"|"按钮_突破.com_rd"|"按钮_突破.com_rd.icon"|"按钮_突破.com_rd.title"

type 技能_闭关突破__组件_技能_密研主界面_广告_ctrl =
	|"有"|"无"
type 技能_闭关突破__组件_技能_密研主界面_技能可突破_ctrl =
	|"否"|"是"
interface 技能_闭关突破__组件_技能_密研主界面
{
	com:技能_闭关突破__组件_技能_密研主界面_com
	ctrl:
	{
	"广告":技能_闭关突破__组件_技能_密研主界面_广告_ctrl
	"技能可突破":技能_闭关突破__组件_技能_密研主界面_技能可突破_ctrl
	}
	trans:never
}
type 技能_闭关突破__组件_技能_单项小_com =
	|"icon"
	|"文本_名称"
	|"文本_等级"
	|"文本_消耗"
	|"组件_进度条"|"组件_进度条.bar"

type 技能_闭关突破__组件_技能_单项小_类型_ctrl =
	|"剑"|"火"|"冰"|"电"|"风"|"地"
type 技能_闭关突破__组件_技能_单项小_解锁_ctrl =
	|"是"|"否"
interface 技能_闭关突破__组件_技能_单项小
{
	com:技能_闭关突破__组件_技能_单项小_com
	ctrl:
	{
	"类型":技能_闭关突破__组件_技能_单项小_类型_ctrl
	"解锁":技能_闭关突破__组件_技能_单项小_解锁_ctrl
	}
	trans:never
}
type 战斗_主界面__进度条_经验_com =
	|"bar"

interface 战斗_主界面__进度条_经验
{
	com:战斗_主界面__进度条_经验_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗_主界面__进度条_持续时间_com =
	|"bar"

interface 战斗_主界面__进度条_持续时间
{
	com:战斗_主界面__进度条_持续时间_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗_主界面__进度条_出怪倒计时_com =
	|"bar"
	|"文本_倒计时"
	|"文本_波数"

interface 战斗_主界面__进度条_出怪倒计时
{
	com:战斗_主界面__进度条_出怪倒计时_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗_主界面__进度条_冷却_com =
	|"bar"

interface 战斗_主界面__进度条_冷却
{
	com:战斗_主界面__进度条_冷却_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 战斗_主界面__组件_特效_战斗进度条头部
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗_主界面__组件_技能_项_com =
	|"icon"
	|"进度条_冷却"|"进度条_冷却.bar"
	|"进度条_持续时间"|"进度条_持续时间.bar"
	|"文本_技能等级"
	|"文本_冷却"

type 战斗_主界面__组件_技能_项_技能_ctrl =
	|"无"|"有"
type 战斗_主界面__组件_技能_项_等级_ctrl =
	|"有"|"无"
interface 战斗_主界面__组件_技能_项
{
	com:战斗_主界面__组件_技能_项_com
	ctrl:
	{
	"技能":战斗_主界面__组件_技能_项_技能_ctrl
	"等级":战斗_主界面__组件_技能_项_等级_ctrl
	}
	trans:never
}
interface 战斗_主界面__组件_战斗倒计时
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗_主界面__组件_战斗_主界面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"leftBg"
	|"rightBg"
	|"组件_关数"|"组件_关数.文本_关数"
	|"进度条_倒计时"|"进度条_倒计时.bar"|"进度条_倒计时.文本_倒计时"|"进度条_倒计时.文本_波数"
	|"进度条_经验"|"进度条_经验.bar"
	|"组件_进度条特效"
	|"按钮_奖励"
	|"按钮_加速"
	|"list"
	|"文本_时间"
	|"文本_等级"
	|"按钮_测试"
	|"按钮_升级"
	|"按钮_转盘"
	|"组件_战斗倒计时"
	|"组件_波次"|"组件_波次.文本_关数"
	|"特效提示"
	|"文本_血量"
	|"文本_提示"

type 战斗_主界面__组件_战斗_主界面_类型_ctrl =
	|"普通"|"秘境"|"无尽试炼"
type 战斗_主界面__组件_战斗_主界面_秘境类型_ctrl =
	|"剑系"|"毒系"|"冰系"|"风系"|"雷系"|"土系"
type 战斗_主界面__组件_战斗_主界面_秘境提示_ctrl =
	|"否"|"是"
interface 战斗_主界面__组件_战斗_主界面
{
	com:战斗_主界面__组件_战斗_主界面_com
	ctrl:
	{
	"类型":战斗_主界面__组件_战斗_主界面_类型_ctrl
	"秘境类型":战斗_主界面__组件_战斗_主界面_秘境类型_ctrl
	"秘境提示":战斗_主界面__组件_战斗_主界面_秘境提示_ctrl
	}
	trans:never
}
type 战斗_主界面__组件_关数_com =
	|"文本_关数"

type 战斗_主界面__组件_关数_类型_ctrl =
	|"普通"|"秘境"|"无尽试炼"
interface 战斗_主界面__组件_关数
{
	com:战斗_主界面__组件_关数_com
	ctrl:
	{
	"类型":战斗_主界面__组件_关数_类型_ctrl
	}
	trans:never
}
type 战斗_主界面__组件_buff提示_秘境_ctrl =
	|"否"|"是"
type 战斗_主界面__组件_buff提示_秘境类型_ctrl =
	|"剑系"|"毒系"|"冰系"|"风系"|"雷系"|"土系"
interface 战斗_主界面__组件_buff提示
{
	com:never
	ctrl:
	{
	"秘境":战斗_主界面__组件_buff提示_秘境_ctrl
	"秘境类型":战斗_主界面__组件_buff提示_秘境类型_ctrl
	}
	trans:never
}
interface 战斗_主界面__按钮_奖励
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗_主界面__按钮_加速_倍速_ctrl =
	|"1"|"2"|"3"
interface 战斗_主界面__按钮_加速
{
	com:never
	ctrl:
	{
	"倍速":战斗_主界面__按钮_加速_倍速_ctrl
	}
	trans:never
}
type 战斗__进度条_怪物血条_com =
	|"bar"

interface 战斗__进度条_怪物血条
{
	com:战斗__进度条_怪物血条_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_输入框_com =
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"list"
	|"文本_内容"
	|"文本_输入框1"
	|"按钮确定1"|"按钮确定1.icon"|"按钮确定1.title"|"按钮确定1.com_rd"|"按钮确定1.com_rd.icon"|"按钮确定1.com_rd.title"
	|"文本_输入框2"
	|"按钮确定2"|"按钮确定2.icon"|"按钮确定2.title"|"按钮确定2.com_rd"|"按钮确定2.com_rd.icon"|"按钮确定2.com_rd.title"
	|"文本_输入框3"
	|"按钮确定3"|"按钮确定3.icon"|"按钮确定3.title"|"按钮确定3.com_rd"|"按钮确定3.com_rd.icon"|"按钮确定3.com_rd.title"
	|"文本_输入框4"
	|"按钮确定4"|"按钮确定4.icon"|"按钮确定4.title"|"按钮确定4.com_rd"|"按钮确定4.com_rd.icon"|"按钮确定4.com_rd.title"
	|"文本_输入框5"
	|"按钮确定5"|"按钮确定5.icon"|"按钮确定5.title"|"按钮确定5.com_rd"|"按钮确定5.com_rd.icon"|"按钮确定5.com_rd.title"

interface 战斗__组件_输入框
{
	com:战斗__组件_输入框_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 战斗__组件_空_不穿透
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 战斗__组件_空
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_珠子_com =
	|"img_ball"

interface 战斗__组件_珠子
{
	com:战斗__组件_珠子_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 战斗__组件_特效_战斗进度条
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_无尽试炼_获得技能_com =
	|"组件_卡牌1"|"组件_卡牌1.组件_卡牌"|"组件_卡牌1.组件_卡牌.icon"|"组件_卡牌1.组件_卡牌.文本_名字"|"组件_卡牌1.组件_卡牌.文本_描述"
	|"组件_卡牌2"|"组件_卡牌2.组件_卡牌"|"组件_卡牌2.组件_卡牌.icon"|"组件_卡牌2.组件_卡牌.文本_名字"|"组件_卡牌2.组件_卡牌.文本_描述"
	|"icon1"
	|"icon2"

interface 战斗__组件_无尽试炼_获得技能
{
	com:战斗__组件_无尽试炼_获得技能_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_无尽试炼_关卡详情_装备_com =
	|"list"
	|"list_gem"

interface 战斗__组件_无尽试炼_关卡详情_装备
{
	com:战斗__组件_无尽试炼_关卡详情_装备_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_指针_选中_ctrl =
	|"否"|"是"
interface 战斗__组件_指针
{
	com:never
	ctrl:
	{
	"选中":战斗__组件_指针_选中_ctrl
	}
	trans:never
}
type 战斗__组件_技能详情_项_com =
	|"组件_技能图标"|"组件_技能图标.icon"
	|"文本_技能名称"

type 战斗__组件_技能详情_项_有技能_ctrl =
	|"是"|"否"
interface 战斗__组件_技能详情_项
{
	com:战斗__组件_技能详情_项_com
	ctrl:
	{
	"有技能":战斗__组件_技能详情_项_有技能_ctrl
	}
	trans:never
}
type 战斗__组件_技能卡牌_项_02_com =
	|"icon"
	|"文本_名字"
	|"文本_描述"

type 战斗__组件_技能卡牌_项_02_选中_ctrl =
	|"否"|"是"
type 战斗__组件_技能卡牌_项_02_新_ctrl =
	|"否"|"是"
type 战斗__组件_技能卡牌_项_02_trans =
	|"t0"
interface 战斗__组件_技能卡牌_项_02
{
	com:战斗__组件_技能卡牌_项_02_com
	ctrl:
	{
	"选中":战斗__组件_技能卡牌_项_02_选中_ctrl
	"新":战斗__组件_技能卡牌_项_02_新_ctrl
	}
	trans:战斗__组件_技能卡牌_项_02_trans
}
type 战斗__组件_技能卡牌_项_com =
	|"组件_卡牌"|"组件_卡牌.icon"|"组件_卡牌.文本_名字"|"组件_卡牌.文本_描述"

type 战斗__组件_技能卡牌_项_trans =
	|"t0"|"t1"
interface 战斗__组件_技能卡牌_项
{
	com:战斗__组件_技能卡牌_项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:战斗__组件_技能卡牌_项_trans
}
interface 战斗__组件_战斗层_怪物血条
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_战斗_选择技能_com =
	|"进度条_经验"|"进度条_经验.bar"
	|"组件_通用_全面屏适配"
	|"按钮_刷新"|"按钮_刷新.title"|"按钮_刷新.icon"
	|"按钮_秘境刷新"|"按钮_秘境刷新.title"|"按钮_秘境刷新.icon"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"
	|"文本_晶石拥有数"
	|"文本_选择技能数"
	|"文本_剩余次数"
	|"组件_技能1"|"组件_技能1.组件_卡牌"|"组件_技能1.组件_卡牌.icon"|"组件_技能1.组件_卡牌.文本_名字"|"组件_技能1.组件_卡牌.文本_描述"
	|"组件_技能2"|"组件_技能2.组件_卡牌"|"组件_技能2.组件_卡牌.icon"|"组件_技能2.组件_卡牌.文本_名字"|"组件_技能2.组件_卡牌.文本_描述"
	|"组件_技能3"|"组件_技能3.组件_卡牌"|"组件_技能3.组件_卡牌.icon"|"组件_技能3.组件_卡牌.文本_名字"|"组件_技能3.组件_卡牌.文本_描述"
	|"组件_技能4"|"组件_技能4.组件_卡牌"|"组件_技能4.组件_卡牌.icon"|"组件_技能4.组件_卡牌.文本_名字"|"组件_技能4.组件_卡牌.文本_描述"
	|"主体"

type 战斗__组件_战斗_选择技能_类型_ctrl =
	|"章节"|"秘境"
type 战斗__组件_战斗_选择技能_trans =
	|"t0"
interface 战斗__组件_战斗_选择技能
{
	com:战斗__组件_战斗_选择技能_com
	ctrl:
	{
	"类型":战斗__组件_战斗_选择技能_类型_ctrl
	}
	trans:战斗__组件_战斗_选择技能_trans
}
type 战斗__组件_战斗_转盘_com =
	|"按钮_关闭"
	|"icon1"|"icon1.icon"
	|"icon2"|"icon2.icon"
	|"icon3"|"icon3.icon"
	|"icon4"|"icon4.icon"
	|"icon5"|"icon5.icon"
	|"icon6"|"icon6.icon"
	|"icon7"|"icon7.icon"
	|"icon8"|"icon8.icon"
	|"组件_指针"
	|"list"
	|"按钮_跳过"|"按钮_跳过.icon"|"按钮_跳过.title"|"按钮_跳过.com_rd"|"按钮_跳过.com_rd.icon"|"按钮_跳过.com_rd.title"
	|"组件_珠子"|"组件_珠子.img_ball"

type 战斗__组件_战斗_转盘_结束_ctrl =
	|"否"|"是"
type 战斗__组件_战斗_转盘_类型_ctrl =
	|"精英"|"首领"
type 战斗__组件_战斗_转盘_珠子_ctrl =
	|"有"|"无"
interface 战斗__组件_战斗_转盘
{
	com:战斗__组件_战斗_转盘_com
	ctrl:
	{
	"结束":战斗__组件_战斗_转盘_结束_ctrl
	"类型":战斗__组件_战斗_转盘_类型_ctrl
	"珠子":战斗__组件_战斗_转盘_珠子_ctrl
	}
	trans:never
}
type 战斗__组件_战斗_测试界面5_com =
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"文本_怪物血量"
	|"文本_怪物攻击"
	|"文本_是否BOSS"
	|"按钮_暂停"|"按钮_暂停.icon"|"按钮_暂停.title"|"按钮_暂停.com_rd"|"按钮_暂停.com_rd.icon"|"按钮_暂停.com_rd.title"
	|"list"
	|"组件_点击区域"

interface 战斗__组件_战斗_测试界面5
{
	com:战斗__组件_战斗_测试界面5_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_战斗_测试界面4_com =
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"list"
	|"list2"

interface 战斗__组件_战斗_测试界面4
{
	com:战斗__组件_战斗_测试界面4_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_战斗_测试界面3_1_com =
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"文本_怪物血量"
	|"按钮_设置血量"|"按钮_设置血量.icon"|"按钮_设置血量.title"|"按钮_设置血量.com_rd"|"按钮_设置血量.com_rd.icon"|"按钮_设置血量.com_rd.title"
	|"文本_每波数量"
	|"按钮_设置每波数量"|"按钮_设置每波数量.icon"|"按钮_设置每波数量.title"|"按钮_设置每波数量.com_rd"|"按钮_设置每波数量.com_rd.icon"|"按钮_设置每波数量.com_rd.title"
	|"按钮_加速10"|"按钮_加速10.icon"|"按钮_加速10.title"|"按钮_加速10.com_rd"|"按钮_加速10.com_rd.icon"|"按钮_加速10.com_rd.title"
	|"按钮_加速5"|"按钮_加速5.icon"|"按钮_加速5.title"|"按钮_加速5.com_rd"|"按钮_加速5.com_rd.icon"|"按钮_加速5.com_rd.title"
	|"按钮_加速2"|"按钮_加速2.icon"|"按钮_加速2.title"|"按钮_加速2.com_rd"|"按钮_加速2.com_rd.icon"|"按钮_加速2.com_rd.title"
	|"按钮_加速1"|"按钮_加速1.icon"|"按钮_加速1.title"|"按钮_加速1.com_rd"|"按钮_加速1.com_rd.icon"|"按钮_加速1.com_rd.title"
	|"按钮_加速"|"按钮_加速.icon"|"按钮_加速.title"|"按钮_加速.com_rd"|"按钮_加速.com_rd.icon"|"按钮_加速.com_rd.title"
	|"文本_加速"
	|"文本_城墙血量"
	|"按钮_设置城墙血量"|"按钮_设置城墙血量.icon"|"按钮_设置城墙血量.title"|"按钮_设置城墙血量.com_rd"|"按钮_设置城墙血量.com_rd.icon"|"按钮_设置城墙血量.com_rd.title"
	|"按钮_停止出怪"|"按钮_停止出怪.icon"|"按钮_停止出怪.title"|"按钮_停止出怪.com_rd"|"按钮_停止出怪.com_rd.icon"|"按钮_停止出怪.com_rd.title"
	|"按钮_出怪设置"|"按钮_出怪设置.icon"|"按钮_出怪设置.title"|"按钮_出怪设置.com_rd"|"按钮_出怪设置.com_rd.icon"|"按钮_出怪设置.com_rd.title"
	|"按钮_设置BOSS"|"按钮_设置BOSS.icon"|"按钮_设置BOSS.title"|"按钮_设置BOSS.com_rd"|"按钮_设置BOSS.com_rd.icon"|"按钮_设置BOSS.com_rd.title"
	|"文本_BOSS"
	|"文本_怪物速度"
	|"按钮_设置速度"|"按钮_设置速度.icon"|"按钮_设置速度.title"|"按钮_设置速度.com_rd"|"按钮_设置速度.com_rd.icon"|"按钮_设置速度.com_rd.title"
	|"按钮_拉远镜头"|"按钮_拉远镜头.icon"|"按钮_拉远镜头.title"|"按钮_拉远镜头.com_rd"|"按钮_拉远镜头.com_rd.icon"|"按钮_拉远镜头.com_rd.title"
	|"文本_镜头提示"
	|"文本_每波间隔"
	|"按钮_设置间隔"|"按钮_设置间隔.icon"|"按钮_设置间隔.title"|"按钮_设置间隔.com_rd"|"按钮_设置间隔.com_rd.icon"|"按钮_设置间隔.com_rd.title"
	|"文本_怪物ID"
	|"按钮_设置怪物"|"按钮_设置怪物.icon"|"按钮_设置怪物.title"|"按钮_设置怪物.com_rd"|"按钮_设置怪物.com_rd.icon"|"按钮_设置怪物.com_rd.title"
	|"组件_属性"|"组件_属性.文本_属性"
	|"列表_扩展按钮"
	|"组件_输入框"|"组件_输入框.panel_bg"|"组件_输入框.panel_bg.title"|"组件_输入框.panel_bg.按钮_关闭"|"组件_输入框.list"|"组件_输入框.文本_内容"|"组件_输入框.文本_输入框1"|"组件_输入框.按钮确定1"|"组件_输入框.按钮确定1.icon"|"组件_输入框.按钮确定1.title"|"组件_输入框.按钮确定1.com_rd"|"组件_输入框.按钮确定1.com_rd.icon"|"组件_输入框.按钮确定1.com_rd.title"|"组件_输入框.文本_输入框2"|"组件_输入框.按钮确定2"|"组件_输入框.按钮确定2.icon"|"组件_输入框.按钮确定2.title"|"组件_输入框.按钮确定2.com_rd"|"组件_输入框.按钮确定2.com_rd.icon"|"组件_输入框.按钮确定2.com_rd.title"|"组件_输入框.文本_输入框3"|"组件_输入框.按钮确定3"|"组件_输入框.按钮确定3.icon"|"组件_输入框.按钮确定3.title"|"组件_输入框.按钮确定3.com_rd"|"组件_输入框.按钮确定3.com_rd.icon"|"组件_输入框.按钮确定3.com_rd.title"|"组件_输入框.文本_输入框4"|"组件_输入框.按钮确定4"|"组件_输入框.按钮确定4.icon"|"组件_输入框.按钮确定4.title"|"组件_输入框.按钮确定4.com_rd"|"组件_输入框.按钮确定4.com_rd.icon"|"组件_输入框.按钮确定4.com_rd.title"|"组件_输入框.文本_输入框5"|"组件_输入框.按钮确定5"|"组件_输入框.按钮确定5.icon"|"组件_输入框.按钮确定5.title"|"组件_输入框.按钮确定5.com_rd"|"组件_输入框.按钮确定5.com_rd.icon"|"组件_输入框.按钮确定5.com_rd.title"
	|"组件_点击区域"

type 战斗__组件_战斗_测试界面3_1_显示输入框_ctrl =
	|"是"|"否"
interface 战斗__组件_战斗_测试界面3_1
{
	com:战斗__组件_战斗_测试界面3_1_com
	ctrl:
	{
	"显示输入框":战斗__组件_战斗_测试界面3_1_显示输入框_ctrl
	}
	trans:never
}
type 战斗__组件_战斗_测试界面3_com =
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"文本_怪物血量"
	|"按钮_设置血量"|"按钮_设置血量.icon"|"按钮_设置血量.title"|"按钮_设置血量.com_rd"|"按钮_设置血量.com_rd.icon"|"按钮_设置血量.com_rd.title"
	|"文本_怪物ID"
	|"按钮_设置怪物"|"按钮_设置怪物.icon"|"按钮_设置怪物.title"|"按钮_设置怪物.com_rd"|"按钮_设置怪物.com_rd.icon"|"按钮_设置怪物.com_rd.title"
	|"文本_城墙血量"
	|"按钮_设置城墙血量"|"按钮_设置城墙血量.icon"|"按钮_设置城墙血量.title"|"按钮_设置城墙血量.com_rd"|"按钮_设置城墙血量.com_rd.icon"|"按钮_设置城墙血量.com_rd.title"
	|"按钮_停止出怪"|"按钮_停止出怪.icon"|"按钮_停止出怪.title"|"按钮_停止出怪.com_rd"|"按钮_停止出怪.com_rd.icon"|"按钮_停止出怪.com_rd.title"
	|"按钮_出怪设置"|"按钮_出怪设置.icon"|"按钮_出怪设置.title"|"按钮_出怪设置.com_rd"|"按钮_出怪设置.com_rd.icon"|"按钮_出怪设置.com_rd.title"
	|"按钮_加速10"|"按钮_加速10.icon"|"按钮_加速10.title"|"按钮_加速10.com_rd"|"按钮_加速10.com_rd.icon"|"按钮_加速10.com_rd.title"
	|"按钮_加速5"|"按钮_加速5.icon"|"按钮_加速5.title"|"按钮_加速5.com_rd"|"按钮_加速5.com_rd.icon"|"按钮_加速5.com_rd.title"
	|"按钮_加速2"|"按钮_加速2.icon"|"按钮_加速2.title"|"按钮_加速2.com_rd"|"按钮_加速2.com_rd.icon"|"按钮_加速2.com_rd.title"
	|"按钮_加速1"|"按钮_加速1.icon"|"按钮_加速1.title"|"按钮_加速1.com_rd"|"按钮_加速1.com_rd.icon"|"按钮_加速1.com_rd.title"
	|"按钮_加速"|"按钮_加速.icon"|"按钮_加速.title"|"按钮_加速.com_rd"|"按钮_加速.com_rd.icon"|"按钮_加速.com_rd.title"
	|"文本_加速"
	|"按钮_设置BOSS"|"按钮_设置BOSS.icon"|"按钮_设置BOSS.title"|"按钮_设置BOSS.com_rd"|"按钮_设置BOSS.com_rd.icon"|"按钮_设置BOSS.com_rd.title"
	|"文本_BOSS"
	|"列表_扩展按钮"
	|"组件_属性"|"组件_属性.文本_属性"
	|"组件_输入框"|"组件_输入框.panel_bg"|"组件_输入框.panel_bg.title"|"组件_输入框.panel_bg.按钮_关闭"|"组件_输入框.list"|"组件_输入框.文本_内容"|"组件_输入框.文本_输入框1"|"组件_输入框.按钮确定1"|"组件_输入框.按钮确定1.icon"|"组件_输入框.按钮确定1.title"|"组件_输入框.按钮确定1.com_rd"|"组件_输入框.按钮确定1.com_rd.icon"|"组件_输入框.按钮确定1.com_rd.title"|"组件_输入框.文本_输入框2"|"组件_输入框.按钮确定2"|"组件_输入框.按钮确定2.icon"|"组件_输入框.按钮确定2.title"|"组件_输入框.按钮确定2.com_rd"|"组件_输入框.按钮确定2.com_rd.icon"|"组件_输入框.按钮确定2.com_rd.title"|"组件_输入框.文本_输入框3"|"组件_输入框.按钮确定3"|"组件_输入框.按钮确定3.icon"|"组件_输入框.按钮确定3.title"|"组件_输入框.按钮确定3.com_rd"|"组件_输入框.按钮确定3.com_rd.icon"|"组件_输入框.按钮确定3.com_rd.title"|"组件_输入框.文本_输入框4"|"组件_输入框.按钮确定4"|"组件_输入框.按钮确定4.icon"|"组件_输入框.按钮确定4.title"|"组件_输入框.按钮确定4.com_rd"|"组件_输入框.按钮确定4.com_rd.icon"|"组件_输入框.按钮确定4.com_rd.title"|"组件_输入框.文本_输入框5"|"组件_输入框.按钮确定5"|"组件_输入框.按钮确定5.icon"|"组件_输入框.按钮确定5.title"|"组件_输入框.按钮确定5.com_rd"|"组件_输入框.按钮确定5.com_rd.icon"|"组件_输入框.按钮确定5.com_rd.title"

type 战斗__组件_战斗_测试界面3_显示输入框_ctrl =
	|"是"|"否"
interface 战斗__组件_战斗_测试界面3
{
	com:战斗__组件_战斗_测试界面3_com
	ctrl:
	{
	"显示输入框":战斗__组件_战斗_测试界面3_显示输入框_ctrl
	}
	trans:never
}
type 战斗__组件_战斗_测试界面2_com =
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"list"
	|"文本_技能"
	|"文本_属性"
	|"list2"
	|"按钮_测试"|"按钮_测试.icon"|"按钮_测试.title"|"按钮_测试.com_rd"|"按钮_测试.com_rd.icon"|"按钮_测试.com_rd.title"
	|"按钮_测试修改器"|"按钮_测试修改器.icon"|"按钮_测试修改器.title"|"按钮_测试修改器.com_rd"|"按钮_测试修改器.com_rd.icon"|"按钮_测试修改器.com_rd.title"

interface 战斗__组件_战斗_测试界面2
{
	com:战斗__组件_战斗_测试界面2_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_战斗_测试界面_com =
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"panel_bg2"|"panel_bg2.title"|"panel_bg2.按钮_关闭"
	|"list"
	|"list2"
	|"list3"
	|"list4"
	|"按钮_继续"|"按钮_继续.icon"|"按钮_继续.title"|"按钮_继续.com_rd"|"按钮_继续.com_rd.icon"|"按钮_继续.com_rd.title"
	|"按钮_撤退"|"按钮_撤退.icon"|"按钮_撤退.title"|"按钮_撤退.com_rd"|"按钮_撤退.com_rd.icon"|"按钮_撤退.com_rd.title"
	|"按钮_失败"|"按钮_失败.icon"|"按钮_失败.title"|"按钮_失败.com_rd"|"按钮_失败.com_rd.icon"|"按钮_失败.com_rd.title"
	|"按钮_胜利"|"按钮_胜利.title"|"按钮_胜利.com_rd"|"按钮_胜利.com_rd.icon"|"按钮_胜利.com_rd.title"
	|"按钮_碰撞盒"|"按钮_碰撞盒.icon"|"按钮_碰撞盒.title"|"按钮_碰撞盒.com_rd"|"按钮_碰撞盒.com_rd.icon"|"按钮_碰撞盒.com_rd.title"
	|"按钮_显示属性"|"按钮_显示属性.icon"|"按钮_显示属性.title"|"按钮_显示属性.com_rd"|"按钮_显示属性.com_rd.icon"|"按钮_显示属性.com_rd.title"
	|"按钮_冷却开关"|"按钮_冷却开关.icon"|"按钮_冷却开关.title"|"按钮_冷却开关.com_rd"|"按钮_冷却开关.com_rd.icon"|"按钮_冷却开关.com_rd.title"
	|"文本_输入HP"
	|"文本_输入时间"
	|"按钮_打印"|"按钮_打印.icon"|"按钮_打印.title"|"按钮_打印.com_rd"|"按钮_打印.com_rd.icon"|"按钮_打印.com_rd.title"
	|"按钮_测试胜利"|"按钮_测试胜利.icon"|"按钮_测试胜利.title"|"按钮_测试胜利.com_rd"|"按钮_测试胜利.com_rd.icon"|"按钮_测试胜利.com_rd.title"
	|"按钮_卡牌预览"|"按钮_卡牌预览.icon"|"按钮_卡牌预览.title"|"按钮_卡牌预览.com_rd"|"按钮_卡牌预览.com_rd.icon"|"按钮_卡牌预览.com_rd.title"
	|"按钮_其它卡牌"|"按钮_其它卡牌.icon"|"按钮_其它卡牌.title"|"按钮_其它卡牌.com_rd"|"按钮_其它卡牌.com_rd.icon"|"按钮_其它卡牌.com_rd.title"

interface 战斗__组件_战斗_测试界面
{
	com:战斗__组件_战斗_测试界面_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_战斗_无尽试炼_关卡详情_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"组件_技能详情"|"组件_技能详情.list"
	|"组件_装备详情"|"组件_装备详情.list"|"组件_装备详情.list_gem"
	|"tab_list"
	|"list"
	|"按钮_撤退"|"按钮_撤退.icon"|"按钮_撤退.组件_红点"|"按钮_撤退.组件_红点.icon"|"按钮_撤退.组件_红点.title"|"按钮_撤退.title"

type 战斗__组件_战斗_无尽试炼_关卡详情_类型_ctrl =
	|"我方技能"|"队友技能"|"我方装备"|"队友装备"
interface 战斗__组件_战斗_无尽试炼_关卡详情
{
	com:战斗__组件_战斗_无尽试炼_关卡详情_com
	ctrl:
	{
	"类型":战斗__组件_战斗_无尽试炼_关卡详情_类型_ctrl
	}
	trans:never
}
type 战斗__组件_战斗_技能详情_com =
	|"list"

interface 战斗__组件_战斗_技能详情
{
	com:战斗__组件_战斗_技能详情_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_战斗_打不过提示_com =
	|"按钮_重新挑战"|"按钮_重新挑战.icon"|"按钮_重新挑战.com_rd"|"按钮_重新挑战.com_rd.icon"|"按钮_重新挑战.com_rd.title"
	|"按钮_强化"|"按钮_强化.icon"|"按钮_强化.com_rd"|"按钮_强化.com_rd.icon"|"按钮_强化.com_rd.title"
	|"按钮_镶嵌宝石"|"按钮_镶嵌宝石.icon"|"按钮_镶嵌宝石.com_rd"|"按钮_镶嵌宝石.com_rd.icon"|"按钮_镶嵌宝石.com_rd.title"
	|"按钮_升级技能"|"按钮_升级技能.icon"|"按钮_升级技能.com_rd"|"按钮_升级技能.com_rd.icon"|"按钮_升级技能.com_rd.title"
	|"按钮组"
	|"描述"

interface 战斗__组件_战斗_打不过提示
{
	com:战斗__组件_战斗_打不过提示_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_战斗_战斗胜利_com =
	|"按钮_伤害统计"
	|"按钮_双倍"|"按钮_双倍.文本_次数"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"
	|"按钮_挑战下关"|"按钮_挑战下关.icon"|"按钮_挑战下关.title"|"按钮_挑战下关.com_rd"|"按钮_挑战下关.com_rd.icon"|"按钮_挑战下关.com_rd.title"
	|"按钮_退出挑战"|"按钮_退出挑战.icon"|"按钮_退出挑战.title"|"按钮_退出挑战.com_rd"|"按钮_退出挑战.com_rd.icon"|"按钮_退出挑战.com_rd.title"
	|"list"

type 战斗__组件_战斗_战斗胜利_星数_ctrl =
	|"1"|"2"|"3"
type 战斗__组件_战斗_战斗胜利_类型_ctrl =
	|"章节"|"秘境"
type 战斗__组件_战斗_战斗胜利_trans =
	|"t0"
interface 战斗__组件_战斗_战斗胜利
{
	com:战斗__组件_战斗_战斗胜利_com
	ctrl:
	{
	"星数":战斗__组件_战斗_战斗胜利_星数_ctrl
	"类型":战斗__组件_战斗_战斗胜利_类型_ctrl
	}
	trans:战斗__组件_战斗_战斗胜利_trans
}
type 战斗__组件_战斗_战斗失败_com =
	|"按钮_伤害统计"
	|"按钮_双倍"|"按钮_双倍.文本_次数"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"
	|"按钮_重新挑战"|"按钮_重新挑战.icon"|"按钮_重新挑战.title"|"按钮_重新挑战.com_rd"|"按钮_重新挑战.com_rd.icon"|"按钮_重新挑战.com_rd.title"
	|"按钮_退出挑战"|"按钮_退出挑战.icon"|"按钮_退出挑战.title"|"按钮_退出挑战.com_rd"|"按钮_退出挑战.com_rd.icon"|"按钮_退出挑战.com_rd.title"
	|"list"

type 战斗__组件_战斗_战斗失败_类型_ctrl =
	|"章节"|"秘境"
type 战斗__组件_战斗_战斗失败_trans =
	|"t0"
interface 战斗__组件_战斗_战斗失败
{
	com:战斗__组件_战斗_战斗失败_com
	ctrl:
	{
	"类型":战斗__组件_战斗_战斗失败_类型_ctrl
	}
	trans:战斗__组件_战斗_战斗失败_trans
}
type 战斗__组件_战斗_怪物项_com =
	|"icon"
	|"文本_怪物名称"

type 战斗__组件_战斗_怪物项_类型_ctrl =
	|"普通"|"精英"|"首领"
interface 战斗__组件_战斗_怪物项
{
	com:战斗__组件_战斗_怪物项_com
	ctrl:
	{
	"类型":战斗__组件_战斗_怪物项_类型_ctrl
	}
	trans:never
}
type 战斗__组件_战斗_怪物_com =
	|"list"

interface 战斗__组件_战斗_怪物
{
	com:战斗__组件_战斗_怪物_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_战斗_奖励预览新_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"组件_战斗_技能详情"|"组件_战斗_技能详情.list"
	|"组件_战斗_怪物"|"组件_战斗_怪物.list"
	|"按钮_继续"|"按钮_继续.icon"|"按钮_继续.title"|"按钮_继续.com_rd"|"按钮_继续.com_rd.icon"|"按钮_继续.com_rd.title"
	|"按钮_撤退"|"按钮_撤退.icon"|"按钮_撤退.title"|"按钮_撤退.com_rd"|"按钮_撤退.com_rd.icon"|"按钮_撤退.com_rd.title"
	|"按钮_统计"|"按钮_统计.icon"|"按钮_统计.组件_红点"|"按钮_统计.组件_红点.icon"|"按钮_统计.组件_红点.title"|"按钮_统计.title"
	|"list"
	|"clist"

type 战斗__组件_战斗_奖励预览新_选择_ctrl =
	|"技能"|"怪物"
interface 战斗__组件_战斗_奖励预览新
{
	com:战斗__组件_战斗_奖励预览新_com
	ctrl:
	{
	"选择":战斗__组件_战斗_奖励预览新_选择_ctrl
	}
	trans:never
}
type 战斗__组件_战斗_奖励预览_com =
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"list"
	|"按钮_撤退"|"按钮_撤退.icon"|"按钮_撤退.title"|"按钮_撤退.com_rd"|"按钮_撤退.com_rd.icon"|"按钮_撤退.com_rd.title"
	|"按钮_继续"|"按钮_继续.icon"|"按钮_继续.title"|"按钮_继续.com_rd"|"按钮_继续.com_rd.icon"|"按钮_继续.com_rd.title"

interface 战斗__组件_战斗_奖励预览
{
	com:战斗__组件_战斗_奖励预览_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_战斗_伤害统计_com =
	|"list"

interface 战斗__组件_战斗_伤害统计
{
	com:战斗__组件_战斗_伤害统计_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_怪物属性_com =
	|"文本_属性"

interface 战斗__组件_怪物属性
{
	com:战斗__组件_怪物属性_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_属性文本_com =
	|"文本_属性"

interface 战斗__组件_属性文本
{
	com:战斗__组件_属性文本_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_宝石_项_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"文本_描述"

type 战斗__组件_宝石_项_宝石_ctrl =
	|"无"|"有"
interface 战斗__组件_宝石_项
{
	com:战斗__组件_宝石_项_com
	ctrl:
	{
	"宝石":战斗__组件_宝石_项_宝石_ctrl
	}
	trans:never
}
type 战斗__组件_奖励格子_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 战斗__组件_奖励格子
{
	com:战斗__组件_奖励格子_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_关卡技能详情_弹窗_com =
	|"效果小弹窗"
	|"文本_效果名称"
	|"文本_效果描述"
	|"modifyIcon"|"modifyIcon.icon"

interface 战斗__组件_关卡技能详情_弹窗
{
	com:战斗__组件_关卡技能详情_弹窗_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_伤害_项_com =
	|"组件_技能图标"|"组件_技能图标.icon"
	|"文本_总伤害"
	|"文本_平均秒伤"

interface 战斗__组件_伤害_项
{
	com:战斗__组件_伤害_项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__组件_个人信息_装备展示item_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"组件_宝石"|"组件_宝石.com1"|"组件_宝石.com2"|"组件_宝石.com3"|"组件_宝石.com4"|"组件_宝石.com5"

interface 战斗__组件_个人信息_装备展示item
{
	com:战斗__组件_个人信息_装备展示item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__测试技能Item3_com =
	|"name"

type 战斗__测试技能Item3_选中_ctrl =
	|"否"|"是"
interface 战斗__测试技能Item3
{
	com:战斗__测试技能Item3_com
	ctrl:
	{
	"选中":战斗__测试技能Item3_选中_ctrl
	}
	trans:never
}
type 战斗__测试技能Item2_com =
	|"name"

type 战斗__测试技能Item2_选中_ctrl =
	|"否"|"是"
interface 战斗__测试技能Item2
{
	com:战斗__测试技能Item2_com
	ctrl:
	{
	"选中":战斗__测试技能Item2_选中_ctrl
	}
	trans:never
}
type 战斗__测试技能Item_com =
	|"name"

interface 战斗__测试技能Item
{
	com:战斗__测试技能Item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__按钮_空_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 战斗__按钮_空
{
	com:never
	ctrl:
	{
	"button":战斗__按钮_空_button_ctrl
	}
	trans:never
}
type 战斗__按钮_测试_多颜色_一级_变暗_com =
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 战斗__按钮_测试_多颜色_一级_变暗_颜色_ctrl =
	|"黄"|"绿"|"灰"|"红"
interface 战斗__按钮_测试_多颜色_一级_变暗
{
	com:战斗__按钮_测试_多颜色_一级_变暗_com
	ctrl:
	{
	"颜色":战斗__按钮_测试_多颜色_一级_变暗_颜色_ctrl
	}
	trans:never
}
type 战斗__按钮_测试_勾选_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 战斗__按钮_测试_勾选
{
	com:never
	ctrl:
	{
	"button":战斗__按钮_测试_勾选_button_ctrl
	}
	trans:never
}
type 战斗__按钮_双倍_com =
	|"文本_次数"

interface 战斗__按钮_双倍
{
	com:战斗__按钮_双倍_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 战斗__按钮_刷新_com =
	|"title"
	|"icon"

type 战斗__按钮_刷新_刷新类型_ctrl =
	|"广告"|"晶石"
interface 战斗__按钮_刷新
{
	com:战斗__按钮_刷新_com
	ctrl:
	{
	"刷新类型":战斗__按钮_刷新_刷新类型_ctrl
	}
	trans:never
}
interface 战斗__按钮_伤害统计
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 开服冲榜__组件_开服冲榜_奖励项_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 开服冲榜__组件_开服冲榜_奖励项
{
	com:开服冲榜__组件_开服冲榜_奖励项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 开服冲榜__组件_开服冲榜_主界面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"icon"
	|"文本_玩家名称"
	|"文本_内容"
	|"文本_倒计时"
	|"top"
	|"btn_rank"|"btn_rank.icon"|"btn_rank.title"|"btn_rank.com_rd"|"btn_rank.com_rd.icon"|"btn_rank.com_rd.title"
	|"页签"
	|"btn_rewards"|"btn_rewards.icon"|"btn_rewards.title"|"btn_rewards.com_rd"|"btn_rewards.com_rd.icon"|"btn_rewards.com_rd.title"
	|"list_rank"
	|"com_rank"|"com_rank.文本_排名"|"com_rank.icon"|"com_rank.文本_玩家名字"|"com_rank.文本_内容"
	|"排名"
	|"页眉"
	|"list_rewards"
	|"文本_排名"
	|"奖励"
	|"btn_close"|"btn_close.icon"|"btn_close.com_rd"|"btn_close.com_rd.icon"|"btn_close.com_rd.title"
	|"bottom"

type 开服冲榜__组件_开服冲榜_主界面_页签_ctrl =
	|"排行"|"奖励"
type 开服冲榜__组件_开服冲榜_主界面_有无上榜_ctrl =
	|"无"|"有"
interface 开服冲榜__组件_开服冲榜_主界面
{
	com:开服冲榜__组件_开服冲榜_主界面_com
	ctrl:
	{
	"页签":开服冲榜__组件_开服冲榜_主界面_页签_ctrl
	"有无上榜":开服冲榜__组件_开服冲榜_主界面_有无上榜_ctrl
	}
	trans:never
}
type 开服冲榜__组件_开服冲榜_item2_com =
	|"文本_排名"
	|"list"

type 开服冲榜__组件_开服冲榜_item2_排名_ctrl =
	|"第一"|"第二"|"第三"|"第四以及以上"
interface 开服冲榜__组件_开服冲榜_item2
{
	com:开服冲榜__组件_开服冲榜_item2_com
	ctrl:
	{
	"排名":开服冲榜__组件_开服冲榜_item2_排名_ctrl
	}
	trans:never
}
type 开服冲榜__组件_开服冲榜_item1_com =
	|"文本_排名"
	|"icon"
	|"文本_玩家名字"
	|"文本_内容"

type 开服冲榜__组件_开服冲榜_item1_排名_ctrl =
	|"第一"|"第二"|"第三"|"第四以及以上"
type 开服冲榜__组件_开服冲榜_item1_自己_ctrl =
	|"否"|"是"
type 开服冲榜__组件_开服冲榜_item1_有无上榜_ctrl =
	|"无"|"有"
interface 开服冲榜__组件_开服冲榜_item1
{
	com:开服冲榜__组件_开服冲榜_item1_com
	ctrl:
	{
	"排名":开服冲榜__组件_开服冲榜_item1_排名_ctrl
	"自己":开服冲榜__组件_开服冲榜_item1_自己_ctrl
	"有无上榜":开服冲榜__组件_开服冲榜_item1_有无上榜_ctrl
	}
	trans:never
}
type 对话弹窗__组件_进度条_更新测试_com =
	|"bar"

interface 对话弹窗__组件_进度条_更新测试
{
	com:对话弹窗__组件_进度条_更新测试_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 对话弹窗__组件_版本更新提示_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"
	|"content"
	|"content2"
	|"version"

interface 对话弹窗__组件_版本更新提示
{
	com:对话弹窗__组件_版本更新提示_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 对话弹窗__组件_热更新测试_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"
	|"组件_进度条"|"组件_进度条.bar"
	|"barTips"
	|"content"

interface 对话弹窗__组件_热更新测试
{
	com:对话弹窗__组件_热更新测试_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 对话弹窗__组件_游戏圈_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"按钮_确定"
	|"按钮_游戏圈"|"按钮_游戏圈.icon"|"按钮_游戏圈.title"|"按钮_游戏圈.com_rd"|"按钮_游戏圈.com_rd.icon"|"按钮_游戏圈.com_rd.title"
	|"content"

interface 对话弹窗__组件_游戏圈
{
	com:对话弹窗__组件_游戏圈_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 对话弹窗__组件_共用_断线提示窗_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"
	|"content"
	|"按钮_测试"

interface 对话弹窗__组件_共用_断线提示窗
{
	com:对话弹窗__组件_共用_断线提示窗_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 对话弹窗__组件_共用_提示窗_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"按钮_取消"|"按钮_取消.icon"|"按钮_取消.title"|"按钮_取消.com_rd"|"按钮_取消.com_rd.icon"|"按钮_取消.com_rd.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"
	|"content"

interface 对话弹窗__组件_共用_提示窗
{
	com:对话弹窗__组件_共用_提示窗_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 对话弹窗__组件_代金券使用提示_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"按钮_取消"|"按钮_取消.icon"|"按钮_取消.title"|"按钮_取消.com_rd"|"按钮_取消.com_rd.icon"|"按钮_取消.com_rd.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"
	|"文本_提示内容"
	|"文本_拥有"

interface 对话弹窗__组件_代金券使用提示
{
	com:对话弹窗__组件_代金券使用提示_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 对话弹窗__按钮_空_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 对话弹窗__按钮_空
{
	com:never
	ctrl:
	{
	"button":对话弹窗__按钮_空_button_ctrl
	}
	trans:never
}
type 启动__组件_启动页_com =
	|"文本_加载中"
	|"mid"

interface 启动__组件_启动页
{
	com:启动__组件_启动页_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 历练__组件_滑动条_滑块
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 历练__组件_滑动条_com =
	|"bar"
	|"grip"

interface 历练__组件_滑动条
{
	com:历练__组件_滑动条_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 历练__组件_历练_奖励Item_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 历练__组件_历练_奖励Item
{
	com:历练__组件_历练_奖励Item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 历练__组件_历练_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"icon"
	|"组件_历练_奖励Item"|"组件_历练_奖励Item.com_goods"|"组件_历练_奖励Item.com_goods.ui看效果用的"
	|"按钮_购买"|"按钮_购买.icon"|"按钮_购买.title"
	|"组件_滑动条"|"组件_滑动条.bar"|"组件_滑动条.grip"

interface 历练__组件_历练
{
	com:历练__组件_历练_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 历练__按钮_购买_黄色_com =
	|"icon"
	|"title"

type 历练__按钮_购买_黄色_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 历练__按钮_购买_黄色
{
	com:历练__按钮_购买_黄色_com
	ctrl:
	{
	"button":历练__按钮_购买_黄色_button_ctrl
	}
	trans:never
}
type 共赴仙途__组件_共赴仙途_页签_com =
	|"icon"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 共赴仙途__组件_共赴仙途_页签_button_ctrl =
	|"up"|"down"
interface 共赴仙途__组件_共赴仙途_页签
{
	com:共赴仙途__组件_共赴仙途_页签_com
	ctrl:
	{
	"button":共赴仙途__组件_共赴仙途_页签_button_ctrl
	}
	trans:never
}
interface 共赴仙途__组件_共赴仙途_底板
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共赴仙途__组件_共赴仙途_主界面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"panel_bg"
	|"btn_close"|"btn_close.icon"|"btn_close.title"|"btn_close.com_rd"|"btn_close.com_rd.icon"|"btn_close.com_rd.title"
	|"组 1"
	|"btnTab1"|"btnTab1.icon"|"btnTab1.title"|"btnTab1.com_rd"|"btnTab1.com_rd.icon"|"btnTab1.com_rd.title"
	|"btnTab2"|"btnTab2.icon"|"btnTab2.title"|"btnTab2.com_rd"|"btnTab2.com_rd.icon"|"btnTab2.com_rd.title"
	|"btnTab3"|"btnTab3.icon"|"btnTab3.title"|"btnTab3.com_rd"|"btnTab3.com_rd.icon"|"btnTab3.com_rd.title"
	|"title"
	|"list"
	|"mid"

type 共赴仙途__组件_共赴仙途_主界面_页签_ctrl =
	|"共研仙法"|"修仙豪礼"|"修仙邀请"
interface 共赴仙途__组件_共赴仙途_主界面
{
	com:共赴仙途__组件_共赴仙途_主界面_com
	ctrl:
	{
	"页签":共赴仙途__组件_共赴仙途_主界面_页签_ctrl
	}
	trans:never
}
type 共赴仙途__组件_共赴仙途_item_com =
	|"text_desc"
	|"btn_goto"|"btn_goto.title"|"btn_goto.com_rd"|"btn_goto.com_rd.icon"|"btn_goto.com_rd.title"
	|"btn_get"|"btn_get.title"|"btn_get.com_rd"|"btn_get.com_rd.icon"|"btn_get.com_rd.title"
	|"list_rewards"

type 共赴仙途__组件_共赴仙途_item_状态_ctrl =
	|"不可领取"|"可领取"|"已领取"
interface 共赴仙途__组件_共赴仙途_item
{
	com:共赴仙途__组件_共赴仙途_item_com
	ctrl:
	{
	"状态":共赴仙途__组件_共赴仙途_item_状态_ctrl
	}
	trans:never
}
type 共赴仙途__组件_共用弹窗_奖励格子_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 共赴仙途__组件_共用弹窗_奖励格子
{
	com:共赴仙途__组件_共用弹窗_奖励格子_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__进度条02_公用_com =
	|"bar"
	|"title"

interface 共用组件__进度条02_公用
{
	com:共用组件__进度条02_公用_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__进度条01_公用_数值_com =
	|"bar"
	|"title"

type 共用组件__进度条01_公用_数值_显示进度文本_ctrl =
	|"是"|"否"
interface 共用组件__进度条01_公用_数值
{
	com:共用组件__进度条01_公用_数值_com
	ctrl:
	{
	"显示进度文本":共用组件__进度条01_公用_数值_显示进度文本_ctrl
	}
	trans:never
}
type 共用组件__组件_装备宝石_品质_ctrl =
	|"灰"|"白"|"绿"|"蓝"|"紫"|"橙"|"红"|"金"
interface 共用组件__组件_装备宝石
{
	com:never
	ctrl:
	{
	"品质":共用组件__组件_装备宝石_品质_ctrl
	}
	trans:never
}
interface 共用组件__组件_特效_多彩宝石特效框
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 共用组件__组件_特效_多彩宝石_装备框
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__组件_技能图标_com =
	|"icon"

interface 共用组件__组件_技能图标
{
	com:共用组件__组件_技能图标_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__组件_宝箱可领取_特效_trans =
	|"t0"
interface 共用组件__组件_宝箱可领取_特效
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:共用组件__组件_宝箱可领取_特效_trans
}
type 共用组件__组件_公用_道具_com =
	|"icon_frame"
	|"icon"
	|"text_number"

type 共用组件__组件_公用_道具_品质_ctrl =
	|"白"|"绿"|"蓝"|"紫"|"橙"|"红"|"金"
interface 共用组件__组件_公用_道具
{
	com:共用组件__组件_公用_道具_com
	ctrl:
	{
	"品质":共用组件__组件_公用_道具_品质_ctrl
	}
	trans:never
}
type 共用组件__组件_公用_装备宝石_com =
	|"com1"
	|"com2"
	|"com3"
	|"com4"
	|"com5"

interface 共用组件__组件_公用_装备宝石
{
	com:共用组件__组件_公用_装备宝石_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__组件_公用_装备_com =
	|"icon_frame"
	|"组件_多彩特效"
	|"icon"
	|"text_level"

type 共用组件__组件_公用_装备_品质_ctrl =
	|"白"|"绿"|"蓝"|"紫"|"橙"|"红"|"金"
interface 共用组件__组件_公用_装备
{
	com:共用组件__组件_公用_装备_com
	ctrl:
	{
	"品质":共用组件__组件_公用_装备_品质_ctrl
	}
	trans:never
}
type 共用组件__组件_公用_红点_com =
	|"icon"
	|"title"

type 共用组件__组件_公用_红点_是否显示红点_ctrl =
	|"不显示"|"显示"
type 共用组件__组件_公用_红点_红点类型_ctrl =
	|"普通红点"|"数字红点"|"新红点"
interface 共用组件__组件_公用_红点
{
	com:共用组件__组件_公用_红点_com
	ctrl:
	{
	"是否显示红点":共用组件__组件_公用_红点_是否显示红点_ctrl
	"红点类型":共用组件__组件_公用_红点_红点类型_ctrl
	}
	trans:never
}
type 共用组件__组件_公用_系别_类型_ctrl =
	|"剑"|"火"|"冰"|"电"|"风"|"地"
interface 共用组件__组件_公用_系别
{
	com:never
	ctrl:
	{
	"类型":共用组件__组件_公用_系别_类型_ctrl
	}
	trans:never
}
type 共用组件__组件_公用_灵宠_com =
	|"icon_frame"
	|"icon"
	|"组件_系别"
	|"text_number"

type 共用组件__组件_公用_灵宠_品质_ctrl =
	|"白"|"绿"|"蓝"|"紫"|"橙"|"红"|"金"
type 共用组件__组件_公用_灵宠_星级_ctrl =
	|"0"|"1"|"2"|"3"
interface 共用组件__组件_公用_灵宠
{
	com:共用组件__组件_公用_灵宠_com
	ctrl:
	{
	"品质":共用组件__组件_公用_灵宠_品质_ctrl
	"星级":共用组件__组件_公用_灵宠_星级_ctrl
	}
	trans:never
}
type 共用组件__组件_公用_消耗_单个_com =
	|"icon"
	|"title"

type 共用组件__组件_公用_消耗_单个_足够_ctrl =
	|"是"|"否"
type 共用组件__组件_公用_消耗_单个_文本颜色_ctrl =
	|"黑"|"白"
interface 共用组件__组件_公用_消耗_单个
{
	com:共用组件__组件_公用_消耗_单个_com
	ctrl:
	{
	"足够":共用组件__组件_公用_消耗_单个_足够_ctrl
	"文本颜色":共用组件__组件_公用_消耗_单个_文本颜色_ctrl
	}
	trans:never
}
type 共用组件__组件_公用_消息气泡_com =
	|"target"

interface 共用组件__组件_公用_消息气泡
{
	com:共用组件__组件_公用_消息气泡_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__组件_公用_拖动文本左对齐_com =
	|"title"

interface 共用组件__组件_公用_拖动文本左对齐
{
	com:共用组件__组件_公用_拖动文本左对齐_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__组件_公用_拖动文本中间对齐_com =
	|"title"

interface 共用组件__组件_公用_拖动文本中间对齐
{
	com:共用组件__组件_公用_拖动文本中间对齐_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__组件_公用_宝箱_com =
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 共用组件__组件_公用_宝箱_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
type 共用组件__组件_公用_宝箱_状态_ctrl =
	|"不可领取"|"可领取"|"已领取"
type 共用组件__组件_公用_宝箱_颜色_ctrl =
	|"紫"|"红"
interface 共用组件__组件_公用_宝箱
{
	com:共用组件__组件_公用_宝箱_com
	ctrl:
	{
	"button":共用组件__组件_公用_宝箱_button_ctrl
	"状态":共用组件__组件_公用_宝箱_状态_ctrl
	"颜色":共用组件__组件_公用_宝箱_颜色_ctrl
	}
	trans:never
}
type 共用组件__组件_公用_宝石_com =
	|"icon_frame"
	|"组件_多彩特效"
	|"icon"
	|"icon_type"
	|"text_number"

type 共用组件__组件_公用_宝石_品质_ctrl =
	|"白"|"绿"|"蓝"|"紫"|"橙"|"红"|"金"
type 共用组件__组件_公用_宝石_上锁_ctrl =
	|"否"|"是"
interface 共用组件__组件_公用_宝石
{
	com:共用组件__组件_公用_宝石_com
	ctrl:
	{
	"品质":共用组件__组件_公用_宝石_品质_ctrl
	"上锁":共用组件__组件_公用_宝石_上锁_ctrl
	}
	trans:never
}
type 共用组件__组件_公用_头像框_com =
	|"icon"

interface 共用组件__组件_公用_头像框
{
	com:共用组件__组件_公用_头像框_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__组件_公共标签_黄_com =
	|"title"

interface 共用组件__组件_公共标签_黄
{
	com:共用组件__组件_公共标签_黄_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__组件_公共弹窗_二级弹窗_黄色_com =
	|"按钮_关闭"
	|"title"

interface 共用组件__组件_公共弹窗_二级弹窗_黄色
{
	com:共用组件__组件_公共弹窗_二级弹窗_黄色_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__组件_公共弹窗_二级弹窗_com =
	|"按钮_关闭"
	|"title"

interface 共用组件__组件_公共弹窗_二级弹窗
{
	com:共用组件__组件_公共弹窗_二级弹窗_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__组件_公共弹窗_三级弹窗_com =
	|"title"
	|"按钮_关闭"

type 共用组件__组件_公共弹窗_三级弹窗_关闭按钮_ctrl =
	|"有"|"无"
interface 共用组件__组件_公共弹窗_三级弹窗
{
	com:共用组件__组件_公共弹窗_三级弹窗_com
	ctrl:
	{
	"关闭按钮":共用组件__组件_公共弹窗_三级弹窗_关闭按钮_ctrl
	}
	trans:never
}
type 共用组件__组件_公共弹窗_一级弹窗_com =
	|"title"
	|"按钮_关闭"

interface 共用组件__组件_公共弹窗_一级弹窗
{
	com:共用组件__组件_公共弹窗_一级弹窗_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 共用组件__空组件
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__物品框_com =
	|"ui看效果用的"

type 共用组件__物品框_trans =
	|"扫光"
interface 共用组件__物品框
{
	com:共用组件__物品框_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:共用组件__物品框_trans
}
type 共用组件__按钮_公用_页签_01_com =
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 共用组件__按钮_公用_页签_01_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 共用组件__按钮_公用_页签_01
{
	com:共用组件__按钮_公用_页签_01_com
	ctrl:
	{
	"button":共用组件__按钮_公用_页签_01_button_ctrl
	}
	trans:never
}
type 共用组件__按钮_公用_空文本_com =
	|"title"

type 共用组件__按钮_公用_空文本_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 共用组件__按钮_公用_空文本
{
	com:共用组件__按钮_公用_空文本_com
	ctrl:
	{
	"button":共用组件__按钮_公用_空文本_button_ctrl
	}
	trans:never
}
type 共用组件__按钮_公用_空_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 共用组件__按钮_公用_空
{
	com:never
	ctrl:
	{
	"button":共用组件__按钮_公用_空_button_ctrl
	}
	trans:never
}
type 共用组件__按钮_公用_消耗_变暗_com =
	|"icon"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 共用组件__按钮_公用_消耗_变暗_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
type 共用组件__按钮_公用_消耗_变暗_颜色_ctrl =
	|"无"|"绿"|"黄"
interface 共用组件__按钮_公用_消耗_变暗
{
	com:共用组件__按钮_公用_消耗_变暗_com
	ctrl:
	{
	"button":共用组件__按钮_公用_消耗_变暗_button_ctrl
	"颜色":共用组件__按钮_公用_消耗_变暗_颜色_ctrl
	}
	trans:never
}
type 共用组件__按钮_公用_消耗2_com =
	|"icon"
	|"smallIcon"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 共用组件__按钮_公用_消耗2_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
type 共用组件__按钮_公用_消耗2_有无图标_ctrl =
	|"有"|"无"
interface 共用组件__按钮_公用_消耗2
{
	com:共用组件__按钮_公用_消耗2_com
	ctrl:
	{
	"button":共用组件__按钮_公用_消耗2_button_ctrl
	"有无图标":共用组件__按钮_公用_消耗2_有无图标_ctrl
	}
	trans:never
}
type 共用组件__按钮_公用_消耗_com =
	|"icon"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 共用组件__按钮_公用_消耗_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
type 共用组件__按钮_公用_消耗_颜色_ctrl =
	|"无"|"绿"|"黄"
interface 共用组件__按钮_公用_消耗
{
	com:共用组件__按钮_公用_消耗_com
	ctrl:
	{
	"button":共用组件__按钮_公用_消耗_button_ctrl
	"颜色":共用组件__按钮_公用_消耗_颜色_ctrl
	}
	trans:never
}
type 共用组件__按钮_公共_锁_com =
	|"icon"

type 共用组件__按钮_公共_锁_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
type 共用组件__按钮_公共_锁_锁_ctrl =
	|"锁住"|"解锁"
interface 共用组件__按钮_公共_锁
{
	com:共用组件__按钮_公共_锁_com
	ctrl:
	{
	"button":共用组件__按钮_公共_锁_button_ctrl
	"锁":共用组件__按钮_公共_锁_锁_ctrl
	}
	trans:never
}
type 共用组件__按钮_公共_通用自动大小复选_com =
	|"icon"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

interface 共用组件__按钮_公共_通用自动大小复选
{
	com:共用组件__按钮_公共_通用自动大小复选_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__按钮_公共_通用自动大小_变暗_com =
	|"icon"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

interface 共用组件__按钮_公共_通用自动大小_变暗
{
	com:共用组件__按钮_公共_通用自动大小_变暗_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__按钮_公共_通用自动大小_com =
	|"icon"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

interface 共用组件__按钮_公共_通用自动大小
{
	com:共用组件__按钮_公共_通用自动大小_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__按钮_公共_通用单选_com =
	|"icon"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

interface 共用组件__按钮_公共_通用单选
{
	com:共用组件__按钮_公共_通用单选_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用组件__按钮_公共_通用_com =
	|"icon"
	|"组件_红点"|"组件_红点.icon"|"组件_红点.title"
	|"title"

type 共用组件__按钮_公共_通用_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 共用组件__按钮_公共_通用
{
	com:共用组件__按钮_公共_通用_com
	ctrl:
	{
	"button":共用组件__按钮_公共_通用_button_ctrl
	}
	trans:never
}
type 共用组件__按钮_公共_消耗多颜色_二级_变暗_com =
	|"icon"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 共用组件__按钮_公共_消耗多颜色_二级_变暗_颜色_ctrl =
	|"灰"|"绿"|"蓝"|"红"
type 共用组件__按钮_公共_消耗多颜色_二级_变暗_有无icon_ctrl =
	|"无"|"有"
interface 共用组件__按钮_公共_消耗多颜色_二级_变暗
{
	com:共用组件__按钮_公共_消耗多颜色_二级_变暗_com
	ctrl:
	{
	"颜色":共用组件__按钮_公共_消耗多颜色_二级_变暗_颜色_ctrl
	"有无icon":共用组件__按钮_公共_消耗多颜色_二级_变暗_有无icon_ctrl
	}
	trans:never
}
type 共用组件__按钮_公共_多颜色_二级_变暗_com =
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 共用组件__按钮_公共_多颜色_二级_变暗_颜色_ctrl =
	|"灰"|"绿"|"蓝"|"红"
interface 共用组件__按钮_公共_多颜色_二级_变暗
{
	com:共用组件__按钮_公共_多颜色_二级_变暗_com
	ctrl:
	{
	"颜色":共用组件__按钮_公共_多颜色_二级_变暗_颜色_ctrl
	}
	trans:never
}
type 共用组件__按钮_公共_多颜色_一级_变暗_com =
	|"icon"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 共用组件__按钮_公共_多颜色_一级_变暗_颜色_ctrl =
	|"黄"|"绿"|"灰"|"红"
type 共用组件__按钮_公共_多颜色_一级_变暗_有无icon_ctrl =
	|"无"|"有"
interface 共用组件__按钮_公共_多颜色_一级_变暗
{
	com:共用组件__按钮_公共_多颜色_一级_变暗_com
	ctrl:
	{
	"颜色":共用组件__按钮_公共_多颜色_一级_变暗_颜色_ctrl
	"有无icon":共用组件__按钮_公共_多颜色_一级_变暗_有无icon_ctrl
	}
	trans:never
}
type 共用组件__按钮_公共_关闭2_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 共用组件__按钮_公共_关闭2
{
	com:never
	ctrl:
	{
	"button":共用组件__按钮_公共_关闭2_button_ctrl
	}
	trans:never
}
type 共用组件__按钮_公共_关闭_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 共用组件__按钮_公共_关闭
{
	com:never
	ctrl:
	{
	"button":共用组件__按钮_公共_关闭_button_ctrl
	}
	trans:never
}
type 共用组件__公用_按钮_提示_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 共用组件__公用_按钮_提示
{
	com:never
	ctrl:
	{
	"button":共用组件__公用_按钮_提示_button_ctrl
	}
	trans:never
}
type 共用组件__公用_按钮_勾选_com =
	|"icon"
	|"title"

type 共用组件__公用_按钮_勾选_button_ctrl =
	|"up"|"down"
interface 共用组件__公用_按钮_勾选
{
	com:共用组件__公用_按钮_勾选_com
	ctrl:
	{
	"button":共用组件__公用_按钮_勾选_button_ctrl
	}
	trans:never
}
type 共用弹窗__组件_搜索弹窗_输入_com =
	|"title"

interface 共用弹窗__组件_搜索弹窗_输入
{
	com:共用弹窗__组件_搜索弹窗_输入_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_搜索弹窗_下拉_popup_com =
	|"list"

interface 共用弹窗__组件_搜索弹窗_下拉_popup
{
	com:共用弹窗__组件_搜索弹窗_下拉_popup_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_搜索弹窗_下拉_item_com =
	|"title"

type 共用弹窗__组件_搜索弹窗_下拉_item_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 共用弹窗__组件_搜索弹窗_下拉_item
{
	com:共用弹窗__组件_搜索弹窗_下拉_item_com
	ctrl:
	{
	"button":共用弹窗__组件_搜索弹窗_下拉_item_button_ctrl
	}
	trans:never
}
type 共用弹窗__组件_搜索弹窗_下拉_com =
	|"title"

type 共用弹窗__组件_搜索弹窗_下拉_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 共用弹窗__组件_搜索弹窗_下拉
{
	com:共用弹窗__组件_搜索弹窗_下拉_com
	ctrl:
	{
	"button":共用弹窗__组件_搜索弹窗_下拉_button_ctrl
	}
	trans:never
}
type 共用弹窗__组件_搜索弹窗_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"组件_下拉框"|"组件_下拉框.title"
	|"组件_输入框"|"组件_输入框.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"
	|"按钮_搜索"|"按钮_搜索.icon"|"按钮_搜索.title"|"按钮_搜索.com_rd"|"按钮_搜索.com_rd.icon"|"按钮_搜索.com_rd.title"

interface 共用弹窗__组件_搜索弹窗
{
	com:共用弹窗__组件_搜索弹窗_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_选择奖励item_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"文本_描述"
	|"按钮_勾选"|"按钮_勾选.icon"|"按钮_勾选.title"
	|"文本_原因"

type 共用弹窗__组件_共用弹窗_选择奖励item_可选择_ctrl =
	|"否"|"是"
type 共用弹窗__组件_共用弹窗_选择奖励item_理由_ctrl =
	|"无"|"已满级"|"已拥有"
interface 共用弹窗__组件_共用弹窗_选择奖励item
{
	com:共用弹窗__组件_共用弹窗_选择奖励item_com
	ctrl:
	{
	"可选择":共用弹窗__组件_共用弹窗_选择奖励item_可选择_ctrl
	"理由":共用弹窗__组件_共用弹窗_选择奖励item_理由_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_选择奖励_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"
	|"按钮_确定"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"

type 共用弹窗__组件_共用弹窗_选择奖励_可选择_ctrl =
	|"否"|"是"
interface 共用弹窗__组件_共用弹窗_选择奖励
{
	com:共用弹窗__组件_共用弹窗_选择奖励_com
	ctrl:
	{
	"可选择":共用弹窗__组件_共用弹窗_选择奖励_可选择_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_装备按钮组_com =
	|"组件_消耗1"|"组件_消耗1.icon"|"组件_消耗1.title"
	|"组件_消耗2"|"组件_消耗2.icon"|"组件_消耗2.title"
	|"按钮_一键升级"|"按钮_一键升级.title"|"按钮_一键升级.com_rd"|"按钮_一键升级.com_rd.icon"|"按钮_一键升级.com_rd.title"
	|"按钮_升级"|"按钮_升级.title"|"按钮_升级.com_rd"|"按钮_升级.com_rd.icon"|"按钮_升级.com_rd.title"
	|"按钮_勾选"|"按钮_勾选.icon"|"按钮_勾选.title"

type 共用弹窗__组件_共用弹窗_装备按钮组_已满级_ctrl =
	|"否"|"是"
interface 共用弹窗__组件_共用弹窗_装备按钮组
{
	com:共用弹窗__组件_共用弹窗_装备按钮组_com
	ctrl:
	{
	"已满级":共用弹窗__组件_共用弹窗_装备按钮组_已满级_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_装备宝石item_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"文本_描述"

type 共用弹窗__组件_共用弹窗_装备宝石item_有宝石_ctrl =
	|"是"|"否"
interface 共用弹窗__组件_共用弹窗_装备宝石item
{
	com:共用弹窗__组件_共用弹窗_装备宝石item_com
	ctrl:
	{
	"有宝石":共用弹窗__组件_共用弹窗_装备宝石item_有宝石_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_装备头部信息_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"文本_攻击力"
	|"文本_等级"

interface 共用弹窗__组件_共用弹窗_装备头部信息
{
	com:共用弹窗__组件_共用弹窗_装备头部信息_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_箭头2_方向_ctrl =
	|"上"|"下"|"左"|"右"
interface 共用弹窗__组件_共用弹窗_箭头2
{
	com:never
	ctrl:
	{
	"方向":共用弹窗__组件_共用弹窗_箭头2_方向_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_箭头_方向_ctrl =
	|"上"|"下"|"左"|"右"
interface 共用弹窗__组件_共用弹窗_箭头
{
	com:never
	ctrl:
	{
	"方向":共用弹窗__组件_共用弹窗_箭头_方向_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_筛选气泡_com =
	|"com1"
	|"com2"
	|"com3"
	|"com4"
	|"com5"
	|"com6"
	|"com7"
	|"com8"
	|"com9"
	|"com10"
	|"com11"
	|"com12"
	|"img_up"
	|"list"

type 共用弹窗__组件_共用弹窗_筛选气泡_方向_ctrl =
	|"上左"|"上中"|"上右"|"右上"|"右中"|"右下"|"下右"|"下中"|"下左"|"左下"|"左中"|"左上"
interface 共用弹窗__组件_共用弹窗_筛选气泡
{
	com:共用弹窗__组件_共用弹窗_筛选气泡_com
	ctrl:
	{
	"方向":共用弹窗__组件_共用弹窗_筛选气泡_方向_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_筛选_com =
	|"com_tips"|"com_tips.com1"|"com_tips.com2"|"com_tips.com3"|"com_tips.com4"|"com_tips.com5"|"com_tips.com6"|"com_tips.com7"|"com_tips.com8"|"com_tips.com9"|"com_tips.com10"|"com_tips.com11"|"com_tips.com12"|"com_tips.img_up"|"com_tips.list"
	|"floatNode"

interface 共用弹窗__组件_共用弹窗_筛选
{
	com:共用弹窗__组件_共用弹窗_筛选_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_查看道具气泡_com =
	|"com1"
	|"com2"
	|"com3"
	|"com4"
	|"com5"
	|"com6"
	|"com7"
	|"com8"
	|"com9"
	|"com10"
	|"com11"
	|"com12"
	|"img_up"
	|"文本_描述"

type 共用弹窗__组件_共用弹窗_查看道具气泡_方向_ctrl =
	|"上左"|"上中"|"上右"|"右上"|"右中"|"右下"|"下右"|"下中"|"下左"|"左下"|"左中"|"左上"
interface 共用弹窗__组件_共用弹窗_查看道具气泡
{
	com:共用弹窗__组件_共用弹窗_查看道具气泡_com
	ctrl:
	{
	"方向":共用弹窗__组件_共用弹窗_查看道具气泡_方向_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_查看道具_com =
	|"com_tips"|"com_tips.com1"|"com_tips.com2"|"com_tips.com3"|"com_tips.com4"|"com_tips.com5"|"com_tips.com6"|"com_tips.com7"|"com_tips.com8"|"com_tips.com9"|"com_tips.com10"|"com_tips.com11"|"com_tips.com12"|"com_tips.img_up"|"com_tips.文本_描述"
	|"floatNode"

interface 共用弹窗__组件_共用弹窗_查看道具
{
	com:共用弹窗__组件_共用弹窗_查看道具_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_查看装备按钮组_com =
	|"按钮_一键升级"|"按钮_一键升级.title"|"按钮_一键升级.com_rd"|"按钮_一键升级.com_rd.icon"|"按钮_一键升级.com_rd.title"
	|"按钮_升级"|"按钮_升级.title"|"按钮_升级.com_rd"|"按钮_升级.com_rd.icon"|"按钮_升级.com_rd.title"
	|"组件_消耗1"|"组件_消耗1.icon"|"组件_消耗1.title"
	|"组件_消耗2"|"组件_消耗2.icon"|"组件_消耗2.title"

interface 共用弹窗__组件_共用弹窗_查看装备按钮组
{
	com:共用弹窗__组件_共用弹窗_查看装备按钮组_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_查看装备头部信息_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"文本_攻击力"
	|"文本_等级"

interface 共用弹窗__组件_共用弹窗_查看装备头部信息
{
	com:共用弹窗__组件_共用弹窗_查看装备头部信息_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_查看装备item_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"文本_描述"

type 共用弹窗__组件_共用弹窗_查看装备item_有宝石_ctrl =
	|"是"|"否"
interface 共用弹窗__组件_共用弹窗_查看装备item
{
	com:共用弹窗__组件_共用弹窗_查看装备item_com
	ctrl:
	{
	"有宝石":共用弹窗__组件_共用弹窗_查看装备item_有宝石_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_查看装备_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"com_equipInfo"|"com_equipInfo.com_goods"|"com_equipInfo.com_goods.ui看效果用的"|"com_equipInfo.文本_攻击力"|"com_equipInfo.文本_等级"
	|"list"
	|"mid"

interface 共用弹窗__组件_共用弹窗_查看装备
{
	com:共用弹窗__组件_共用弹窗_查看装备_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_查看宝石气泡_com =
	|"com1"
	|"com2"
	|"com3"
	|"com4"
	|"com5"
	|"com6"
	|"com7"
	|"com8"
	|"com9"
	|"com10"
	|"com11"
	|"com12"
	|"img_up"
	|"com_goods"|"com_goods.ui看效果用的"
	|"文本_名字"
	|"文本_描述"

type 共用弹窗__组件_共用弹窗_查看宝石气泡_方向_ctrl =
	|"上左"|"上中"|"上右"|"右上"|"右中"|"右下"|"下右"|"下中"|"下左"|"左下"|"左中"|"左上"
interface 共用弹窗__组件_共用弹窗_查看宝石气泡
{
	com:共用弹窗__组件_共用弹窗_查看宝石气泡_com
	ctrl:
	{
	"方向":共用弹窗__组件_共用弹窗_查看宝石气泡_方向_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_查看宝石_com =
	|"com_tips"|"com_tips.com1"|"com_tips.com2"|"com_tips.com3"|"com_tips.com4"|"com_tips.com5"|"com_tips.com6"|"com_tips.com7"|"com_tips.com8"|"com_tips.com9"|"com_tips.com10"|"com_tips.com11"|"com_tips.com12"|"com_tips.img_up"|"com_tips.com_goods"|"com_tips.com_goods.ui看效果用的"|"com_tips.文本_名字"|"com_tips.文本_描述"
	|"floatNode"

interface 共用弹窗__组件_共用弹窗_查看宝石
{
	com:共用弹窗__组件_共用弹窗_查看宝石_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_查看奖励气泡_com =
	|"com1"
	|"com2"
	|"com3"
	|"com4"
	|"com5"
	|"com6"
	|"com7"
	|"com8"
	|"com9"
	|"com10"
	|"com11"
	|"com12"
	|"img_up"
	|"list"

type 共用弹窗__组件_共用弹窗_查看奖励气泡_方向_ctrl =
	|"上左"|"上中"|"上右"|"右上"|"右中"|"右下"|"下右"|"下中"|"下左"|"左下"|"左中"|"左上"
interface 共用弹窗__组件_共用弹窗_查看奖励气泡
{
	com:共用弹窗__组件_共用弹窗_查看奖励气泡_com
	ctrl:
	{
	"方向":共用弹窗__组件_共用弹窗_查看奖励气泡_方向_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_查看奖励_com =
	|"com_tips"|"com_tips.com1"|"com_tips.com2"|"com_tips.com3"|"com_tips.com4"|"com_tips.com5"|"com_tips.com6"|"com_tips.com7"|"com_tips.com8"|"com_tips.com9"|"com_tips.com10"|"com_tips.com11"|"com_tips.com12"|"com_tips.img_up"|"com_tips.list"
	|"floatNode"

interface 共用弹窗__组件_共用弹窗_查看奖励
{
	com:共用弹窗__组件_共用弹窗_查看奖励_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_操作装备_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"com_goods"|"com_goods.ui看效果用的"
	|"文本_攻击力"
	|"攻击力"
	|"文本_等级"
	|"等级"
	|"comItem1"|"comItem1.ui看效果用的"
	|"comItem2"|"comItem2.ui看效果用的"
	|"comItem3"|"comItem3.ui看效果用的"
	|"comItem4"|"comItem4.ui看效果用的"
	|"comItem5"|"comItem5.ui看效果用的"
	|"槽位"
	|"btn_left"|"btn_left.icon"|"btn_left.com_rd"|"btn_left.com_rd.icon"|"btn_left.com_rd.title"
	|"btn_right"|"btn_right.icon"|"btn_right.com_rd"|"btn_right.com_rd.icon"|"btn_right.com_rd.title"
	|"按钮_一键卸下"|"按钮_一键卸下.icon"|"按钮_一键卸下.com_rd"|"按钮_一键卸下.com_rd.icon"|"按钮_一键卸下.com_rd.title"
	|"list"
	|"组件_消耗1"|"组件_消耗1.icon"|"组件_消耗1.title"
	|"组件_消耗2"|"组件_消耗2.icon"|"组件_消耗2.title"
	|"按钮_一键升级"|"按钮_一键升级.title"|"按钮_一键升级.com_rd"|"按钮_一键升级.com_rd.icon"|"按钮_一键升级.com_rd.title"
	|"按钮_升级"|"按钮_升级.title"|"按钮_升级.com_rd"|"按钮_升级.com_rd.icon"|"按钮_升级.com_rd.title"
	|"按钮_勾选"|"按钮_勾选.icon"|"按钮_勾选.title"
	|"mid"

type 共用弹窗__组件_共用弹窗_操作装备_已升满_ctrl =
	|"否"|"是"
interface 共用弹窗__组件_共用弹窗_操作装备
{
	com:共用弹窗__组件_共用弹窗_操作装备_com
	ctrl:
	{
	"已升满":共用弹窗__组件_共用弹窗_操作装备_已升满_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_操作宝石气泡_com =
	|"com1"
	|"com2"
	|"com3"
	|"com4"
	|"com5"
	|"com6"
	|"com7"
	|"com8"
	|"com9"
	|"com10"
	|"com11"
	|"com12"
	|"img_up"
	|"com_goods"|"com_goods.ui看效果用的"
	|"富文本_名字"
	|"文本_描述"
	|"按钮_卸下"|"按钮_卸下.title"|"按钮_卸下.com_rd"|"按钮_卸下.com_rd.icon"|"按钮_卸下.com_rd.title"
	|"按钮_洗炼"|"按钮_洗炼.title"|"按钮_洗炼.com_rd"|"按钮_洗炼.com_rd.icon"|"按钮_洗炼.com_rd.title"
	|"按钮_锁"|"按钮_锁.icon"

type 共用弹窗__组件_共用弹窗_操作宝石气泡_方向_ctrl =
	|"上左"|"上中"|"上右"|"右上"|"右中"|"右下"|"下右"|"下中"|"下左"|"左下"|"左中"|"左上"
type 共用弹窗__组件_共用弹窗_操作宝石气泡_能否洗练_ctrl =
	|"否"|"是"
type 共用弹窗__组件_共用弹窗_操作宝石气泡_显示箭头_ctrl =
	|"是"|"否"
interface 共用弹窗__组件_共用弹窗_操作宝石气泡
{
	com:共用弹窗__组件_共用弹窗_操作宝石气泡_com
	ctrl:
	{
	"方向":共用弹窗__组件_共用弹窗_操作宝石气泡_方向_ctrl
	"能否洗练":共用弹窗__组件_共用弹窗_操作宝石气泡_能否洗练_ctrl
	"显示箭头":共用弹窗__组件_共用弹窗_操作宝石气泡_显示箭头_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_操作宝石_com =
	|"com_tips"|"com_tips.com1"|"com_tips.com2"|"com_tips.com3"|"com_tips.com4"|"com_tips.com5"|"com_tips.com6"|"com_tips.com7"|"com_tips.com8"|"com_tips.com9"|"com_tips.com10"|"com_tips.com11"|"com_tips.com12"|"com_tips.img_up"|"com_tips.com_goods"|"com_tips.com_goods.ui看效果用的"|"com_tips.富文本_名字"|"com_tips.文本_描述"|"com_tips.按钮_卸下"|"com_tips.按钮_卸下.title"|"com_tips.按钮_卸下.com_rd"|"com_tips.按钮_卸下.com_rd.icon"|"com_tips.按钮_卸下.com_rd.title"|"com_tips.按钮_洗炼"|"com_tips.按钮_洗炼.title"|"com_tips.按钮_洗炼.com_rd"|"com_tips.按钮_洗炼.com_rd.icon"|"com_tips.按钮_洗炼.com_rd.title"|"com_tips.按钮_锁"|"com_tips.按钮_锁.icon"
	|"floatNode"

interface 共用弹窗__组件_共用弹窗_操作宝石
{
	com:共用弹窗__组件_共用弹窗_操作宝石_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_提示_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"content"
	|"按钮_勾选"|"按钮_勾选.icon"|"按钮_勾选.title"
	|"btn_cancel"|"btn_cancel.icon"|"btn_cancel.title"|"btn_cancel.com_rd"|"btn_cancel.com_rd.icon"|"btn_cancel.com_rd.title"
	|"btn_certain"|"btn_certain.icon"|"btn_certain.title"|"btn_certain.com_rd"|"btn_certain.com_rd.icon"|"btn_certain.com_rd.title"

type 共用弹窗__组件_共用弹窗_提示_有无勾选_ctrl =
	|"无"|"有"
type 共用弹窗__组件_共用弹窗_提示_按钮个数_ctrl =
	|"一个"|"两个"
interface 共用弹窗__组件_共用弹窗_提示
{
	com:共用弹窗__组件_共用弹窗_提示_com
	ctrl:
	{
	"有无勾选":共用弹窗__组件_共用弹窗_提示_有无勾选_ctrl
	"按钮个数":共用弹窗__组件_共用弹窗_提示_按钮个数_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_怪物信息_com =
	|"bg"
	|"按钮_关闭"
	|"icon"
	|"文本_名字"
	|"com_desc"|"com_desc.title"
	|"mid"

interface 共用弹窗__组件_共用弹窗_怪物信息
{
	com:共用弹窗__组件_共用弹窗_怪物信息_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_属性预览item_com =
	|"title"

interface 共用弹窗__组件_共用弹窗_属性预览item
{
	com:共用弹窗__组件_共用弹窗_属性预览item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_属性预览_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"

interface 共用弹窗__组件_共用弹窗_属性预览
{
	com:共用弹窗__组件_共用弹窗_属性预览_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_奖励预览_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"
	|"mid"
	|"btn_cancel"|"btn_cancel.title"|"btn_cancel.com_rd"|"btn_cancel.com_rd.icon"|"btn_cancel.com_rd.title"
	|"btn_certain"|"btn_certain.title"|"btn_certain.com_rd"|"btn_certain.com_rd.icon"|"btn_certain.com_rd.title"

type 共用弹窗__组件_共用弹窗_奖励预览_按钮个数_ctrl =
	|"一个"|"两个"
interface 共用弹窗__组件_共用弹窗_奖励预览
{
	com:共用弹窗__组件_共用弹窗_奖励预览_com
	ctrl:
	{
	"按钮个数":共用弹窗__组件_共用弹窗_奖励预览_按钮个数_ctrl
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_奖励物品_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

interface 共用弹窗__组件_共用弹窗_奖励物品
{
	com:共用弹窗__组件_共用弹窗_奖励物品_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_共用弹窗_奖励格子_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 共用弹窗__组件_共用弹窗_奖励格子
{
	com:共用弹窗__组件_共用弹窗_奖励格子_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__组件_充值弹窗item_com =
	|"icon"
	|"title"
	|"text_get"
	|"btn_buy"|"btn_buy.icon"|"btn_buy.title"|"btn_buy.com_rd"|"btn_buy.com_rd.icon"|"btn_buy.com_rd.title"
	|"text_give"

type 共用弹窗__组件_充值弹窗item_首次购买_ctrl =
	|"否"|"是"
interface 共用弹窗__组件_充值弹窗item
{
	com:共用弹窗__组件_充值弹窗item_com
	ctrl:
	{
	"首次购买":共用弹窗__组件_充值弹窗item_首次购买_ctrl
	}
	trans:never
}
type 共用弹窗__组件_充值弹窗_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"

interface 共用弹窗__组件_充值弹窗
{
	com:共用弹窗__组件_充值弹窗_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用弹窗__按钮_公用弹窗_筛选按钮_com =
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 共用弹窗__按钮_公用弹窗_筛选按钮_变灰_ctrl =
	|"否"|"是"
interface 共用弹窗__按钮_公用弹窗_筛选按钮
{
	com:共用弹窗__按钮_公用弹窗_筛选按钮_com
	ctrl:
	{
	"变灰":共用弹窗__按钮_公用弹窗_筛选按钮_变灰_ctrl
	}
	trans:never
}
type 共用加载中__组件_背景_com =
	|"背景"

interface 共用加载中__组件_背景
{
	com:共用加载中__组件_背景_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用加载中__组件_图片加载_trans =
	|"t0"
interface 共用加载中__组件_图片加载
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:共用加载中__组件_图片加载_trans
}
type 共用加载中__组件_加载中_动画_trans =
	|"t0"
interface 共用加载中__组件_加载中_动画
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:共用加载中__组件_加载中_动画_trans
}
type 共用加载中__组件_加载中_com =
	|"背景"|"背景.背景"
	|"组件_动画"
	|"提示"

interface 共用加载中__组件_加载中
{
	com:共用加载中__组件_加载中_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用_点击特效__组件_点击特效_com =
	|"组件_点击"

interface 共用_点击特效__组件_点击特效
{
	com:共用_点击特效__组件_点击特效_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用_点击特效__特效_百恋_点击特效_trans =
	|"动效_点击特效"
interface 共用_点击特效__特效_百恋_点击特效
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:共用_点击特效__特效_百恋_点击特效_trans
}
interface 共用_刘海屏适配__组件_通用_浮动界面标识
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 共用_刘海屏适配__组件_通用_全面屏适配_延展
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 共用_刘海屏适配__组件_通用_全面屏适配_留海底_ctrl =
	|"显示"|"隐藏"
interface 共用_刘海屏适配__组件_通用_全面屏适配
{
	com:never
	ctrl:
	{
	"留海底":共用_刘海屏适配__组件_通用_全面屏适配_留海底_ctrl
	}
	trans:never
}
interface 共用_刘海屏适配__组件_通用_全屏界面标识
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 公用_飘字__组件_首页_飘字Item_com =
	|"content"

type 公用_飘字__组件_首页_飘字Item_trans =
	|"动效_消失"
interface 公用_飘字__组件_首页_飘字Item
{
	com:公用_飘字__组件_首页_飘字Item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:公用_飘字__组件_首页_飘字Item_trans
}
type 公用_飘字__组件_首页_飘字_com =
	|"pop_target"|"pop_target.target"

interface 公用_飘字__组件_首页_飘字
{
	com:公用_飘字__组件_首页_飘字_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 公用_飘字__组件_滚动公告_项_com =
	|"文本_公告"

interface 公用_飘字__组件_滚动公告_项
{
	com:公用_飘字__组件_滚动公告_项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 公用_飘字__组件_滚动公告_com =
	|"组件_通用_全面屏适配"
	|"组件_公告内容"|"组件_公告内容.文本_公告"

interface 公用_飘字__组件_滚动公告
{
	com:公用_飘字__组件_滚动公告_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 公用0__组件_特效_公用按钮特效_trans =
	|"t0"
interface 公用0__组件_特效_公用按钮特效
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:公用0__组件_特效_公用按钮特效_trans
}
type 主界面_门派__组件_页签_com =
	|"icon"
	|"title"
	|"红点"|"红点.icon"|"红点.title"

type 主界面_门派__组件_页签_选中_ctrl =
	|"否"|"是"
type 主界面_门派__组件_页签_测试_ctrl =
	|"否"|"是"
interface 主界面_门派__组件_页签
{
	com:主界面_门派__组件_页签_com
	ctrl:
	{
	"选中":主界面_门派__组件_页签_选中_ctrl
	"测试":主界面_门派__组件_页签_测试_ctrl
	}
	trans:never
}
type 主界面_门派__组件_阵法技能_项_com =
	|"icon"
	|"文本_名字"
	|"文本_等级"
	|"文本_描述"
	|"文本_冷却"
	|"按钮_升级"|"按钮_升级.title"|"按钮_升级.com_rd"|"按钮_升级.com_rd.icon"|"按钮_升级.com_rd.title"
	|"文本_解锁等级"

type 主界面_门派__组件_阵法技能_项_状态_ctrl =
	|"未解锁"|"已解锁"|"满级"|"查看"
interface 主界面_门派__组件_阵法技能_项
{
	com:主界面_门派__组件_阵法技能_项_com
	ctrl:
	{
	"状态":主界面_门派__组件_阵法技能_项_状态_ctrl
	}
	trans:never
}
type 主界面_门派__组件_阵法升级_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"组件_技能1"|"组件_技能1.icon"|"组件_技能1.文本_名字"|"组件_技能1.文本_等级"|"组件_技能1.文本_描述"|"组件_技能1.文本_冷却"|"组件_技能1.按钮_升级"|"组件_技能1.按钮_升级.title"|"组件_技能1.按钮_升级.com_rd"|"组件_技能1.按钮_升级.com_rd.icon"|"组件_技能1.按钮_升级.com_rd.title"|"组件_技能1.文本_解锁等级"
	|"组件_技能2"|"组件_技能2.icon"|"组件_技能2.文本_名字"|"组件_技能2.文本_等级"|"组件_技能2.文本_描述"|"组件_技能2.文本_冷却"|"组件_技能2.按钮_升级"|"组件_技能2.按钮_升级.title"|"组件_技能2.按钮_升级.com_rd"|"组件_技能2.按钮_升级.com_rd.icon"|"组件_技能2.按钮_升级.com_rd.title"|"组件_技能2.文本_解锁等级"
	|"组件_消耗"|"组件_消耗.icon"|"组件_消耗.title"
	|"按钮_升级"|"按钮_升级.title"|"按钮_升级.com_rd"|"按钮_升级.com_rd.icon"|"按钮_升级.com_rd.title"

interface 主界面_门派__组件_阵法升级
{
	com:主界面_门派__组件_阵法升级_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_门派__组件_阵法_com =
	|"组件_通用_全面屏适配"
	|"文本_等级"
	|"文本_护盾"
	|"list"
	|"按钮_说明"
	|"按钮_升级"|"按钮_升级.icon"|"按钮_升级.title"|"按钮_升级.com_rd"|"按钮_升级.com_rd.icon"|"按钮_升级.com_rd.title"
	|"组件_消耗"|"组件_消耗.icon"|"组件_消耗.title"

type 主界面_门派__组件_阵法_满级_ctrl =
	|"否"|"是"
interface 主界面_门派__组件_阵法
{
	com:主界面_门派__组件_阵法_com
	ctrl:
	{
	"满级":主界面_门派__组件_阵法_满级_ctrl
	}
	trans:never
}
type 主界面_门派__组件_门派_图鉴_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"按钮_基础"|"按钮_基础.icon"|"按钮_基础.title"|"按钮_基础.com_rd"|"按钮_基础.com_rd.icon"|"按钮_基础.com_rd.title"
	|"按钮_特殊"|"按钮_特殊.icon"|"按钮_特殊.title"|"按钮_特殊.com_rd"|"按钮_特殊.com_rd.icon"|"按钮_特殊.com_rd.title"
	|"list"

interface 主界面_门派__组件_门派_图鉴
{
	com:主界面_门派__组件_门派_图鉴_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_门派__组件_门派_主界面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"list"

interface 主界面_门派__组件_门派_主界面
{
	com:主界面_门派__组件_门派_主界面_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_门派__组件_锻造奖励_项_com =
	|"icon"
	|"文本_倒计时"
	|"文本_数量"

type 主界面_门派__组件_锻造奖励_项_解锁_ctrl =
	|"否"|"是"
type 主界面_门派__组件_锻造奖励_项_状态_ctrl =
	|"空"|"锻造中"|"可领取"
interface 主界面_门派__组件_锻造奖励_项
{
	com:主界面_门派__组件_锻造奖励_项_com
	ctrl:
	{
	"解锁":主界面_门派__组件_锻造奖励_项_解锁_ctrl
	"状态":主界面_门派__组件_锻造奖励_项_状态_ctrl
	}
	trans:never
}
type 主界面_门派__组件_锻造_项_com =
	|"list"
	|"按钮_升级"|"按钮_升级.title"|"按钮_升级.com_rd"|"按钮_升级.com_rd.icon"|"按钮_升级.com_rd.title"
	|"按钮_加速"|"按钮_加速.title"|"按钮_加速.com_rd"|"按钮_加速.com_rd.icon"|"按钮_加速.com_rd.title"
	|"按钮_广告"|"按钮_广告.com_rd"|"按钮_广告.com_rd.icon"|"按钮_广告.com_rd.title"
	|"按钮_领取"|"按钮_领取.title"|"按钮_领取.com_rd"|"按钮_领取.com_rd.icon"|"按钮_领取.com_rd.title"
	|"组件_消耗"|"组件_消耗.icon"|"组件_消耗.title"
	|"按钮_说明"
	|"文本_等级"
	|"文本_提示"
	|"文本_升级中"

type 主界面_门派__组件_锻造_项_类型_ctrl =
	|"金币"|"宝石"|"装备"
type 主界面_门派__组件_锻造_项_状态_ctrl =
	|"不可升级"|"可升级"|"升级中"|"满级"
type 主界面_门派__组件_锻造_项_广告_ctrl =
	|"无"|"有"
interface 主界面_门派__组件_锻造_项
{
	com:主界面_门派__组件_锻造_项_com
	ctrl:
	{
	"类型":主界面_门派__组件_锻造_项_类型_ctrl
	"状态":主界面_门派__组件_锻造_项_状态_ctrl
	"广告":主界面_门派__组件_锻造_项_广告_ctrl
	}
	trans:never
}
type 主界面_门派__组件_锻造_升级预览_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"文本_当前耗时"
	|"文本_当前等级"
	|"文本_下一等级"
	|"文本_下一耗时"
	|"文本_当前上限"
	|"文本_下一上限"
	|"文本_产出"
	|"文本_升级耗时"
	|"组件_消耗"|"组件_消耗.icon"|"组件_消耗.title"
	|"按钮_确定"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"
	|"icon"

interface 主界面_门派__组件_锻造_升级预览
{
	com:主界面_门派__组件_锻造_升级预览_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_门派__组件_锻造_加速提示_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"icon"
	|"文本_提示"
	|"按钮_取消"|"按钮_取消.icon"|"按钮_取消.title"|"按钮_取消.com_rd"|"按钮_取消.com_rd.icon"|"按钮_取消.com_rd.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"

interface 主界面_门派__组件_锻造_加速提示
{
	com:主界面_门派__组件_锻造_加速提示_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_门派__组件_锻造_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"list"

interface 主界面_门派__组件_锻造
{
	com:主界面_门派__组件_锻造_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_门派__组件_邀请_项_com =
	|"icon1"
	|"icon2"
	|"icon3"
	|"组件_玩家1"|"组件_玩家1.文本_名字"|"组件_玩家1.icon"
	|"组件_玩家2"|"组件_玩家2.文本_名字"|"组件_玩家2.icon"
	|"组件_玩家3"|"组件_玩家3.文本_名字"|"组件_玩家3.icon"
	|"组件_玩家4"|"组件_玩家4.文本_名字"|"组件_玩家4.icon"
	|"组件_玩家5"|"组件_玩家5.文本_名字"|"组件_玩家5.icon"
	|"文本_效率"
	|"文本_收益1"
	|"文本_收益2"
	|"文本_收益3"
	|"按钮_说明"

interface 主界面_门派__组件_邀请_项
{
	com:主界面_门派__组件_邀请_项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_门派__组件_邀请_玩家_项_com =
	|"文本_名字"
	|"icon"

type 主界面_门派__组件_邀请_玩家_项_玩家_ctrl =
	|"无"|"有"
interface 主界面_门派__组件_邀请_玩家_项
{
	com:主界面_门派__组件_邀请_玩家_项_com
	ctrl:
	{
	"玩家":主界面_门派__组件_邀请_玩家_项_玩家_ctrl
	}
	trans:never
}
type 主界面_门派__组件_进度条_com =
	|"bar"

interface 主界面_门派__组件_进度条
{
	com:主界面_门派__组件_进度条_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_门派__组件_图鉴信息_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"组件_图鉴"|"组件_图鉴.icon"
	|"文本_名字"
	|"文本_描述"

interface 主界面_门派__组件_图鉴信息
{
	com:主界面_门派__组件_图鉴信息_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_门派__组件_图鉴_项_com =
	|"icon"

type 主界面_门派__组件_图鉴_项_类型_ctrl =
	|"1"|"2"|"3"
interface 主界面_门派__组件_图鉴_项
{
	com:主界面_门派__组件_图鉴_项_com
	ctrl:
	{
	"类型":主界面_门派__组件_图鉴_项_类型_ctrl
	}
	trans:never
}
type 主界面_门派__按钮_广告_com =
	|"com_rd"|"com_rd.icon"|"com_rd.title"

interface 主界面_门派__按钮_广告
{
	com:主界面_门派__按钮_广告_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__组件_角色_装备项_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"组件_宝石"|"组件_宝石.com1"|"组件_宝石.com2"|"组件_宝石.com3"|"组件_宝石.com4"|"组件_宝石.com5"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

interface 主界面_角色__组件_角色_装备项
{
	com:主界面_角色__组件_角色_装备项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__组件_角色_技能分页_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"list"
	|"按钮_密研"|"按钮_密研.icon"|"按钮_密研.title"|"按钮_密研.com_rd"|"按钮_密研.com_rd.icon"|"按钮_密研.com_rd.title"

interface 主界面_角色__组件_角色_技能分页
{
	com:主界面_角色__组件_角色_技能分页_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__组件_角色_属性预览界面_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"

interface 主界面_角色__组件_角色_属性预览界面
{
	com:主界面_角色__组件_角色_属性预览界面_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__组件_角色_属性单项_com =
	|"title"

interface 主界面_角色__组件_角色_属性单项
{
	com:主界面_角色__组件_角色_属性单项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__组件_角色_宝石页昵称修改界面_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"按钮_修改"|"按钮_修改.title"|"按钮_修改.com_rd"|"按钮_修改.com_rd.icon"|"按钮_修改.com_rd.title"
	|"宝石_页签_1"|"宝石_页签_1.title"
	|"宝石_页签_3"|"宝石_页签_3.title"
	|"宝石_页签_2"|"宝石_页签_2.title"
	|"text"

interface 主界面_角色__组件_角色_宝石页昵称修改界面
{
	com:主界面_角色__组件_角色_宝石页昵称修改界面_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__组件_角色_宝石分页item_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"icon_selected"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 主界面_角色__组件_角色_宝石分页item_选中_ctrl =
	|"否"|"是"
type 主界面_角色__组件_角色_宝石分页item_镶嵌数量_ctrl =
	|"0"|"1"|"2"|"3"
interface 主界面_角色__组件_角色_宝石分页item
{
	com:主界面_角色__组件_角色_宝石分页item_com
	ctrl:
	{
	"选中":主界面_角色__组件_角色_宝石分页item_选中_ctrl
	"镶嵌数量":主界面_角色__组件_角色_宝石分页item_镶嵌数量_ctrl
	}
	trans:never
}
type 主界面_角色__组件_角色_宝石分页_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"list"
	|"按钮_宝石筛选"|"按钮_宝石筛选.icon"|"按钮_宝石筛选.title"|"按钮_宝石筛选.com_rd"|"按钮_宝石筛选.com_rd.icon"|"按钮_宝石筛选.com_rd.title"
	|"按钮_一键升级"|"按钮_一键升级.icon"|"按钮_一键升级.title"|"按钮_一键升级.com_rd"|"按钮_一键升级.com_rd.icon"|"按钮_一键升级.com_rd.title"
	|"按钮_一键合成"|"按钮_一键合成.icon"|"按钮_一键合成.title"|"按钮_一键合成.com_rd"|"按钮_一键合成.com_rd.icon"|"按钮_一键合成.com_rd.title"
	|"按钮组"

interface 主界面_角色__组件_角色_宝石分页
{
	com:主界面_角色__组件_角色_宝石分页_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__组件_角色_主界面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"iconHalf"
	|"背景"
	|"equipType2"|"equipType2.com_goods"|"equipType2.com_goods.ui看效果用的"|"equipType2.组件_宝石"|"equipType2.组件_宝石.com1"|"equipType2.组件_宝石.com2"|"equipType2.组件_宝石.com3"|"equipType2.组件_宝石.com4"|"equipType2.组件_宝石.com5"|"equipType2.com_rd"|"equipType2.com_rd.icon"|"equipType2.com_rd.title"
	|"equipType6"|"equipType6.com_goods"|"equipType6.com_goods.ui看效果用的"|"equipType6.组件_宝石"|"equipType6.组件_宝石.com1"|"equipType6.组件_宝石.com2"|"equipType6.组件_宝石.com3"|"equipType6.组件_宝石.com4"|"equipType6.组件_宝石.com5"|"equipType6.com_rd"|"equipType6.com_rd.icon"|"equipType6.com_rd.title"
	|"equipType5"|"equipType5.com_goods"|"equipType5.com_goods.ui看效果用的"|"equipType5.组件_宝石"|"equipType5.组件_宝石.com1"|"equipType5.组件_宝石.com2"|"equipType5.组件_宝石.com3"|"equipType5.组件_宝石.com4"|"equipType5.组件_宝石.com5"|"equipType5.com_rd"|"equipType5.com_rd.icon"|"equipType5.com_rd.title"
	|"equipType3"|"equipType3.com_goods"|"equipType3.com_goods.ui看效果用的"|"equipType3.组件_宝石"|"equipType3.组件_宝石.com1"|"equipType3.组件_宝石.com2"|"equipType3.组件_宝石.com3"|"equipType3.组件_宝石.com4"|"equipType3.组件_宝石.com5"|"equipType3.com_rd"|"equipType3.com_rd.icon"|"equipType3.com_rd.title"
	|"equipType1"|"equipType1.com_goods"|"equipType1.com_goods.ui看效果用的"|"equipType1.组件_宝石"|"equipType1.组件_宝石.com1"|"equipType1.组件_宝石.com2"|"equipType1.组件_宝石.com3"|"equipType1.组件_宝石.com4"|"equipType1.组件_宝石.com5"|"equipType1.com_rd"|"equipType1.com_rd.icon"|"equipType1.com_rd.title"
	|"equipType4"|"equipType4.com_goods"|"equipType4.com_goods.ui看效果用的"|"equipType4.组件_宝石"|"equipType4.组件_宝石.com1"|"equipType4.组件_宝石.com2"|"equipType4.组件_宝石.com3"|"equipType4.组件_宝石.com4"|"equipType4.组件_宝石.com5"|"equipType4.com_rd"|"equipType4.com_rd.icon"|"equipType4.com_rd.title"
	|"装备"
	|"文本_战斗力"
	|"按钮_属性预览"
	|"按钮_皮肤"
	|"基本信息"
	|"宝石_页签_1"|"宝石_页签_1.title"
	|"宝石_页签_2"|"宝石_页签_2.title"
	|"宝石_页签_3"|"宝石_页签_3.title"
	|"按钮_修改宝石页签"|"按钮_修改宝石页签.icon"|"按钮_修改宝石页签.com_rd"|"按钮_修改宝石页签.com_rd.icon"|"按钮_修改宝石页签.com_rd.title"
	|"装备页切换"
	|"按钮_宝石"|"按钮_宝石.icon"|"按钮_宝石.title"|"按钮_宝石.com_rd"|"按钮_宝石.com_rd.icon"|"按钮_宝石.com_rd.title"
	|"按钮_技能"|"按钮_技能.icon"|"按钮_技能.title"|"按钮_技能.com_rd"|"按钮_技能.com_rd.icon"|"按钮_技能.com_rd.title"
	|"页签"

type 主界面_角色__组件_角色_主界面_页签_ctrl =
	|"宝石"|"技能"
interface 主界面_角色__组件_角色_主界面
{
	com:主界面_角色__组件_角色_主界面_com
	ctrl:
	{
	"页签":主界面_角色__组件_角色_主界面_页签_ctrl
	}
	trans:never
}
type 主界面_角色__组件_装备升级成功_com =
	|"list"
	|"文本_战力"
	|"文本_战力新"

interface 主界面_角色__组件_装备升级成功
{
	com:主界面_角色__组件_装备升级成功_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__组件_装备升级_项_com =
	|"com_goods1"|"com_goods1.ui看效果用的"
	|"com_goods2"|"com_goods2.ui看效果用的"

interface 主界面_角色__组件_装备升级_项
{
	com:主界面_角色__组件_装备升级_项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__组件_技能_进度条_com =
	|"bar"

interface 主界面_角色__组件_技能_进度条
{
	com:主界面_角色__组件_技能_进度条_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__组件_技能_效果项_com =
	|"文本_名称"
	|"文本_等级"
	|"按钮_查看"

type 主界面_角色__组件_技能_效果项_解锁_ctrl =
	|"是"|"否"
type 主界面_角色__组件_技能_效果项_显示效果_ctrl =
	|"是"|"否"
interface 主界面_角色__组件_技能_效果项
{
	com:主界面_角色__组件_技能_效果项_com
	ctrl:
	{
	"解锁":主界面_角色__组件_技能_效果项_解锁_ctrl
	"显示效果":主界面_角色__组件_技能_效果项_显示效果_ctrl
	}
	trans:never
}
type 主界面_角色__组件_技能_属性项大_com =
	|"文本_名称"
	|"文本_值"
	|"文本_值2"

interface 主界面_角色__组件_技能_属性项大
{
	com:主界面_角色__组件_技能_属性项大_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__组件_技能_属性项_com =
	|"文本_名称"
	|"文本_值"

interface 主界面_角色__组件_技能_属性项
{
	com:主界面_角色__组件_技能_属性项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__组件_技能_单项小_com =
	|"icon"
	|"文本_名称"
	|"文本_等级"
	|"文本_消耗"
	|"组件_进度条"|"组件_进度条.bar"

type 主界面_角色__组件_技能_单项小_类型_ctrl =
	|"剑"|"火"|"冰"|"电"|"风"|"地"
type 主界面_角色__组件_技能_单项小_解锁_ctrl =
	|"是"|"否"
interface 主界面_角色__组件_技能_单项小
{
	com:主界面_角色__组件_技能_单项小_com
	ctrl:
	{
	"类型":主界面_角色__组件_技能_单项小_类型_ctrl
	"解锁":主界面_角色__组件_技能_单项小_解锁_ctrl
	}
	trans:never
}
type 主界面_角色__组件_技能_单项_com =
	|"文本_名称"
	|"文本_等级"
	|"文本_消耗"
	|"组件_进度条"|"组件_进度条.bar"
	|"组件_技能图标"|"组件_技能图标.icon"
	|"文本_解锁等级"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 主界面_角色__组件_技能_单项_类型_ctrl =
	|"剑"|"火"|"冰"|"电"|"风"|"地"
type 主界面_角色__组件_技能_单项_解锁_ctrl =
	|"是"|"否"
type 主界面_角色__组件_技能_单项_满级_ctrl =
	|"否"|"是"
interface 主界面_角色__组件_技能_单项
{
	com:主界面_角色__组件_技能_单项_com
	ctrl:
	{
	"类型":主界面_角色__组件_技能_单项_类型_ctrl
	"解锁":主界面_角色__组件_技能_单项_解锁_ctrl
	"满级":主界面_角色__组件_技能_单项_满级_ctrl
	}
	trans:never
}
type 主界面_角色__组件_宝石_页签单项_com =
	|"title"

interface 主界面_角色__组件_宝石_页签单项
{
	com:主界面_角色__组件_宝石_页签单项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__组件_宝石_列表项_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"文本_描述"

type 主界面_角色__组件_宝石_列表项_有宝石_ctrl =
	|"是"|"否"
interface 主界面_角色__组件_宝石_列表项
{
	com:主界面_角色__组件_宝石_列表项_com
	ctrl:
	{
	"有宝石":主界面_角色__组件_宝石_列表项_有宝石_ctrl
	}
	trans:never
}
type 主界面_角色__组件_卡牌信息_项_com =
	|"list"
	|"文本_技能描述"
	|"文本_卡牌名字"
	|"文本_解锁"

type 主界面_角色__组件_卡牌信息_项_显示解锁_ctrl =
	|"否"|"是"
interface 主界面_角色__组件_卡牌信息_项
{
	com:主界面_角色__组件_卡牌信息_项_com
	ctrl:
	{
	"显示解锁":主界面_角色__组件_卡牌信息_项_显示解锁_ctrl
	}
	trans:never
}
type 主界面_角色__组件_卡片查看_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"list"

interface 主界面_角色__组件_卡片查看
{
	com:主界面_角色__组件_卡片查看_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__组件_前置条件_项_com =
	|"文本_条件"

interface 主界面_角色__组件_前置条件_项
{
	com:主界面_角色__组件_前置条件_项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__按钮_遮罩_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 主界面_角色__按钮_遮罩
{
	com:never
	ctrl:
	{
	"button":主界面_角色__按钮_遮罩_button_ctrl
	}
	trans:never
}
type 主界面_角色__按钮_角色_页签_com =
	|"icon"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 主界面_角色__按钮_角色_页签_button_ctrl =
	|"up"|"down"
interface 主界面_角色__按钮_角色_页签
{
	com:主界面_角色__按钮_角色_页签_com
	ctrl:
	{
	"button":主界面_角色__按钮_角色_页签_button_ctrl
	}
	trans:never
}
type 主界面_角色__按钮_角色_装备分页_com =
	|"title"

type 主界面_角色__按钮_角色_装备分页_解锁_ctrl =
	|"是"|"否"
type 主界面_角色__按钮_角色_装备分页_选中_ctrl =
	|"否"|"是"
interface 主界面_角色__按钮_角色_装备分页
{
	com:主界面_角色__按钮_角色_装备分页_com
	ctrl:
	{
	"解锁":主界面_角色__按钮_角色_装备分页_解锁_ctrl
	"选中":主界面_角色__按钮_角色_装备分页_选中_ctrl
	}
	trans:never
}
interface 主界面_角色__按钮_角色_皮肤
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 主界面_角色__按钮_角色_属性预览
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_角色__按钮_查看效果_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
type 主界面_角色__按钮_查看效果_锁_ctrl =
	|"锁住"|"解锁"
interface 主界面_角色__按钮_查看效果
{
	com:never
	ctrl:
	{
	"button":主界面_角色__按钮_查看效果_button_ctrl
	"锁":主界面_角色__按钮_查看效果_锁_ctrl
	}
	trans:never
}
type 主界面_角色__按钮_宝石_页签大_com =
	|"title"

type 主界面_角色__按钮_宝石_页签大_选中_ctrl =
	|"是"|"否"
type 主界面_角色__按钮_宝石_页签大_解锁_ctrl =
	|"否"|"是"
interface 主界面_角色__按钮_宝石_页签大
{
	com:主界面_角色__按钮_宝石_页签大_com
	ctrl:
	{
	"选中":主界面_角色__按钮_宝石_页签大_选中_ctrl
	"解锁":主界面_角色__按钮_宝石_页签大_解锁_ctrl
	}
	trans:never
}
type 主界面_角色__按钮_下一级_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
type 主界面_角色__按钮_下一级_锁_ctrl =
	|"锁住"|"解锁"
interface 主界面_角色__按钮_下一级
{
	com:never
	ctrl:
	{
	"button":主界面_角色__按钮_下一级_button_ctrl
	"锁":主界面_角色__按钮_下一级_锁_ctrl
	}
	trans:never
}
type 主界面_角色__弹窗_技能_详情_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"文本_描述"
	|"文本_名称"
	|"组件_技能图标"|"组件_技能图标.icon"
	|"listAttr"
	|"按钮_技能总览"
	|"list"
	|"效果小弹窗"
	|"文本_效果名称"
	|"文本_效果描述"
	|"modifyIcon"|"modifyIcon.icon"
	|"组件_消耗1"|"组件_消耗1.icon"|"组件_消耗1.title"
	|"组件_消耗2"|"组件_消耗2.icon"|"组件_消耗2.title"
	|"按钮_突破"|"按钮_突破.title"|"按钮_突破.com_rd"|"按钮_突破.com_rd.icon"|"按钮_突破.com_rd.title"
	|"按钮_遮罩"
	|"按钮_勾选"|"按钮_勾选.icon"|"按钮_勾选.title"
	|"技能下级效果"
	|"listNextAttr"

type 主界面_角色__弹窗_技能_详情_显示下一级效果_ctrl =
	|"否"|"是"
type 主界面_角色__弹窗_技能_详情_显示效果小弹窗_ctrl =
	|"否"|"是"
type 主界面_角色__弹窗_技能_详情_遮罩_ctrl =
	|"否"|"是"
type 主界面_角色__弹窗_技能_详情_四行属性_ctrl =
	|"否"|"是"
type 主界面_角色__弹窗_技能_详情_满级_ctrl =
	|"否"|"是"
interface 主界面_角色__弹窗_技能_详情
{
	com:主界面_角色__弹窗_技能_详情_com
	ctrl:
	{
	"显示下一级效果":主界面_角色__弹窗_技能_详情_显示下一级效果_ctrl
	"显示效果小弹窗":主界面_角色__弹窗_技能_详情_显示效果小弹窗_ctrl
	"遮罩":主界面_角色__弹窗_技能_详情_遮罩_ctrl
	"四行属性":主界面_角色__弹窗_技能_详情_四行属性_ctrl
	"满级":主界面_角色__弹窗_技能_详情_满级_ctrl
	}
	trans:never
}
type 主界面_角色__弹窗_宝石_详情_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"com_goods"|"com_goods.ui看效果用的"
	|"富文本_名字"
	|"文本_所属部位"
	|"所属部位"
	|"list_wearTab"
	|"已镶页签"
	|"文本_描述"
	|"按钮_锁定"|"按钮_锁定.icon"
	|"按钮_洗炼"|"按钮_洗炼.title"|"按钮_洗炼.com_rd"|"按钮_洗炼.com_rd.icon"|"按钮_洗炼.com_rd.title"
	|"按钮_镶嵌"|"按钮_镶嵌.title"|"按钮_镶嵌.com_rd"|"按钮_镶嵌.com_rd.icon"|"按钮_镶嵌.com_rd.title"
	|"按钮_遮罩"
	|"list"

type 主界面_角色__弹窗_宝石_详情_选择宝石_ctrl =
	|"否"|"是"
type 主界面_角色__弹窗_宝石_详情_能否洗练_ctrl =
	|"不能"|"能"
type 主界面_角色__弹窗_宝石_详情_是否装备_ctrl =
	|"否"|"是"
interface 主界面_角色__弹窗_宝石_详情
{
	com:主界面_角色__弹窗_宝石_详情_com
	ctrl:
	{
	"选择宝石":主界面_角色__弹窗_宝石_详情_选择宝石_ctrl
	"能否洗练":主界面_角色__弹窗_宝石_详情_能否洗练_ctrl
	"是否装备":主界面_角色__弹窗_宝石_详情_是否装备_ctrl
	}
	trans:never
}
type 主界面_角色__弹窗_宝石_洗炼_com =
	|"panel_bg"|"panel_bg.按钮_关闭"|"panel_bg.title"
	|"按钮_洗练属性预览"
	|"原属性"
	|"com_goods_1"|"com_goods_1.ui看效果用的"
	|"文本_原属性"|"文本_原属性.title"
	|"新属性"
	|"com_goods_2"|"com_goods_2.ui看效果用的"
	|"文本_新属性"|"文本_新属性.title"
	|"组 20"
	|"按钮_洗炼"|"按钮_洗炼.title"|"按钮_洗炼.com_rd"|"按钮_洗炼.com_rd.icon"|"按钮_洗炼.com_rd.title"
	|"按钮_放弃"|"按钮_放弃.title"|"按钮_放弃.com_rd"|"按钮_放弃.com_rd.icon"|"按钮_放弃.com_rd.title"
	|"按钮_替换"|"按钮_替换.title"|"按钮_替换.com_rd"|"按钮_替换.com_rd.icon"|"按钮_替换.com_rd.title"
	|"按钮_继续洗炼"|"按钮_继续洗炼.title"|"按钮_继续洗炼.com_rd"|"按钮_继续洗炼.com_rd.icon"|"按钮_继续洗炼.com_rd.title"
	|"组件_消耗"|"组件_消耗.icon"|"组件_消耗.title"

type 主界面_角色__弹窗_宝石_洗炼_状态_ctrl =
	|"洗炼前"|"洗炼后"
interface 主界面_角色__弹窗_宝石_洗炼
{
	com:主界面_角色__弹窗_宝石_洗炼_com
	ctrl:
	{
	"状态":主界面_角色__弹窗_宝石_洗炼_状态_ctrl
	}
	trans:never
}
type 主界面_角色__Component1_com =
	|"效果小弹窗"
	|"文本_效果名称"
	|"文本_效果描述"
	|"modifyIcon"

type 主界面_角色__Component1_显示效果小弹窗_ctrl =
	|"否"|"是"
interface 主界面_角色__Component1
{
	com:主界面_角色__Component1_com
	ctrl:
	{
	"显示效果小弹窗":主界面_角色__Component1_显示效果小弹窗_ctrl
	}
	trans:never
}
type 主界面_秘境__组件_秘境_项_com =
	|"按钮_排行"|"按钮_排行.icon"|"按钮_排行.组件_红点"|"按钮_排行.组件_红点.icon"|"按钮_排行.组件_红点.title"|"按钮_排行.title"
	|"按钮_进入"|"按钮_进入.icon"|"按钮_进入.组件_红点"|"按钮_进入.组件_红点.icon"|"按钮_进入.组件_红点.title"|"按钮_进入.title"
	|"按钮_提示"
	|"com_goods"|"com_goods.ui看效果用的"
	|"com_rd"|"com_rd.icon"|"com_rd.title"
	|"文本_冷却"
	|"奖励"
	|"文本_描述"
	|"文本_持续时间"
	|"文本_层数"
	|"文本_解锁条件"

type 主界面_秘境__组件_秘境_项_类型_ctrl =
	|"锁妖塔"|"剑系"|"毒系"|"冰系"|"风系"|"雷系"|"土系"
type 主界面_秘境__组件_秘境_项_奖励_ctrl =
	|"无"|"有"
type 主界面_秘境__组件_秘境_项_冷却中_ctrl =
	|"否"|"是"
type 主界面_秘境__组件_秘境_项_解锁_ctrl =
	|"否"|"是"
interface 主界面_秘境__组件_秘境_项
{
	com:主界面_秘境__组件_秘境_项_com
	ctrl:
	{
	"类型":主界面_秘境__组件_秘境_项_类型_ctrl
	"奖励":主界面_秘境__组件_秘境_项_奖励_ctrl
	"冷却中":主界面_秘境__组件_秘境_项_冷却中_ctrl
	"解锁":主界面_秘境__组件_秘境_项_解锁_ctrl
	}
	trans:never
}
type 主界面_秘境__组件_秘境_无尽试炼_项_com =
	|"按钮_排行"|"按钮_排行.icon"|"按钮_排行.组件_红点"|"按钮_排行.组件_红点.icon"|"按钮_排行.组件_红点.title"|"按钮_排行.title"
	|"按钮_进入"|"按钮_进入.icon"|"按钮_进入.组件_红点"|"按钮_进入.组件_红点.icon"|"按钮_进入.组件_红点.title"|"按钮_进入.title"
	|"按钮_提示"
	|"文本_层数"
	|"文本_解锁条件"

type 主界面_秘境__组件_秘境_无尽试炼_项_解锁_ctrl =
	|"否"|"是"
interface 主界面_秘境__组件_秘境_无尽试炼_项
{
	com:主界面_秘境__组件_秘境_无尽试炼_项_com
	ctrl:
	{
	"解锁":主界面_秘境__组件_秘境_无尽试炼_项_解锁_ctrl
	}
	trans:never
}
type 主界面_秘境__组件_秘境_主界面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"list"

interface 主界面_秘境__组件_秘境_主界面
{
	com:主界面_秘境__组件_秘境_主界面_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_战斗__进度条_战斗_节点进度_com =
	|"bar"

interface 主界面_战斗__进度条_战斗_节点进度
{
	com:主界面_战斗__进度条_战斗_节点进度_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_战斗__组件_节点进度_com =
	|"节点进度"
	|"组件_通关宝箱1"|"组件_通关宝箱1.特效"|"组件_通关宝箱1.icon"|"组件_通关宝箱1.iconOpen"|"组件_通关宝箱1.title"
	|"组件_通关宝箱2"|"组件_通关宝箱2.特效"|"组件_通关宝箱2.icon"|"组件_通关宝箱2.iconOpen"|"组件_通关宝箱2.title"
	|"组件_通关宝箱3"|"组件_通关宝箱3.特效"|"组件_通关宝箱3.icon"|"组件_通关宝箱3.iconOpen"|"组件_通关宝箱3.title"

interface 主界面_战斗__组件_节点进度
{
	com:主界面_战斗__组件_节点进度_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_战斗__组件_战斗_进入游戏_com =
	|"按钮_进入游戏"|"按钮_进入游戏.icon"|"按钮_进入游戏.title"|"按钮_进入游戏.com_rd"|"按钮_进入游戏.com_rd.icon"|"按钮_进入游戏.com_rd.title"
	|"icon_res"
	|"文本_体力消耗"

interface 主界面_战斗__组件_战斗_进入游戏
{
	com:主界面_战斗__组件_战斗_进入游戏_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_战斗__组件_战斗_章节选择item_com =
	|"icon"

type 主界面_战斗__组件_战斗_章节选择item_完美通关_ctrl =
	|"否"|"是"
type 主界面_战斗__组件_战斗_章节选择item_节点个数_ctrl =
	|"1"|"2"|"3"|"4"|"5"
interface 主界面_战斗__组件_战斗_章节选择item
{
	com:主界面_战斗__组件_战斗_章节选择item_com
	ctrl:
	{
	"完美通关":主界面_战斗__组件_战斗_章节选择item_完美通关_ctrl
	"节点个数":主界面_战斗__组件_战斗_章节选择item_节点个数_ctrl
	}
	trans:never
}
type 主界面_战斗__组件_战斗_章节选择_com =
	|"list"
	|"按钮_详情"|"按钮_详情.icon"|"按钮_详情.com_rd"|"按钮_详情.com_rd.icon"|"按钮_详情.com_rd.title"
	|"文本_章节"
	|"章节"
	|"按钮_左"|"按钮_左.icon"|"按钮_左.com_rd"|"按钮_左.com_rd.icon"|"按钮_左.com_rd.title"
	|"按钮_右"|"按钮_右.icon"|"按钮_右.com_rd"|"按钮_右.com_rd.icon"|"按钮_右.com_rd.title"
	|"bg"
	|"文本_坚守时间"
	|"文本_城墙保存"
	|"节点情况"
	|"节点卷轴"
	|"进度条"|"进度条.bar"
	|"节点1"|"节点1.icon"|"节点1.title"|"节点1.comStar1"|"节点1.comStar2"|"节点1.comStar3"|"节点1.com_rd"|"节点1.com_rd.icon"|"节点1.com_rd.title"
	|"节点2"|"节点2.icon"|"节点2.title"|"节点2.comStar1"|"节点2.comStar2"|"节点2.comStar3"|"节点2.com_rd"|"节点2.com_rd.icon"|"节点2.com_rd.title"
	|"节点3"|"节点3.icon"|"节点3.title"|"节点3.comStar1"|"节点3.comStar2"|"节点3.comStar3"|"节点3.com_rd"|"节点3.com_rd.icon"|"节点3.com_rd.title"
	|"节点4"|"节点4.icon"|"节点4.title"|"节点4.comStar1"|"节点4.comStar2"|"节点4.comStar3"|"节点4.com_rd"|"节点4.com_rd.icon"|"节点4.com_rd.title"
	|"节点5"|"节点5.icon"|"节点5.title"|"节点5.comStar1"|"节点5.comStar2"|"节点5.comStar3"|"节点5.com_rd"|"节点5.com_rd.icon"|"节点5.com_rd.title"
	|"节点"
	|"tips"
	|"快速扫荡"|"快速扫荡.按钮_快速扫荡"|"快速扫荡.按钮_快速扫荡.icon"|"快速扫荡.按钮_快速扫荡.title"|"快速扫荡.按钮_快速扫荡.com_rd"|"快速扫荡.按钮_快速扫荡.com_rd.icon"|"快速扫荡.按钮_快速扫荡.com_rd.title"|"快速扫荡.文本_快速扫荡章节"|"快速扫荡.com_rd"|"快速扫荡.com_rd.icon"|"快速扫荡.com_rd.title"
	|"进入游戏"|"进入游戏.按钮_进入游戏"|"进入游戏.按钮_进入游戏.icon"|"进入游戏.按钮_进入游戏.title"|"进入游戏.按钮_进入游戏.com_rd"|"进入游戏.按钮_进入游戏.com_rd.icon"|"进入游戏.按钮_进入游戏.com_rd.title"|"进入游戏.icon_res"|"进入游戏.文本_体力消耗"
	|"章节宝箱"|"章节宝箱.按钮_章节宝箱"|"章节宝箱.按钮_章节宝箱.icon"|"章节宝箱.按钮_章节宝箱.title"|"章节宝箱.按钮_章节宝箱.com_rd"|"章节宝箱.按钮_章节宝箱.com_rd.icon"|"章节宝箱.按钮_章节宝箱.com_rd.title"|"章节宝箱.com_rd"|"章节宝箱.com_rd.icon"|"章节宝箱.com_rd.title"|"章节宝箱.文本_章节宝箱星数"

type 主界面_战斗__组件_战斗_章节选择_节点个数_ctrl =
	|"1"|"2"|"3"|"4"|"5"
type 主界面_战斗__组件_战斗_章节选择_有无扫荡_ctrl =
	|"无"|"有"
type 主界面_战斗__组件_战斗_章节选择_节点状态_ctrl =
	|"未挑战"|"未通关"|"已通关"|"完美通关"
type 主界面_战斗__组件_战斗_章节选择_显示详情_ctrl =
	|"是"|"否"
interface 主界面_战斗__组件_战斗_章节选择
{
	com:主界面_战斗__组件_战斗_章节选择_com
	ctrl:
	{
	"节点个数":主界面_战斗__组件_战斗_章节选择_节点个数_ctrl
	"有无扫荡":主界面_战斗__组件_战斗_章节选择_有无扫荡_ctrl
	"节点状态":主界面_战斗__组件_战斗_章节选择_节点状态_ctrl
	"显示详情":主界面_战斗__组件_战斗_章节选择_显示详情_ctrl
	}
	trans:never
}
type 主界面_战斗__组件_战斗_章节宝箱_com =
	|"按钮_章节宝箱"|"按钮_章节宝箱.icon"|"按钮_章节宝箱.title"|"按钮_章节宝箱.com_rd"|"按钮_章节宝箱.com_rd.icon"|"按钮_章节宝箱.com_rd.title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"
	|"文本_章节宝箱星数"

type 主界面_战斗__组件_战斗_章节宝箱_状态_ctrl =
	|"不可领取"|"可领取"|"已领取全部"
interface 主界面_战斗__组件_战斗_章节宝箱
{
	com:主界面_战斗__组件_战斗_章节宝箱_com
	ctrl:
	{
	"状态":主界面_战斗__组件_战斗_章节宝箱_状态_ctrl
	}
	trans:never
}
type 主界面_战斗__组件_战斗_竖_入口列表_com =
	|"list"

interface 主界面_战斗__组件_战斗_竖_入口列表
{
	com:主界面_战斗__组件_战斗_竖_入口列表_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_战斗__组件_战斗_横_入口列表_com =
	|"遮罩"
	|"list"
	|"按钮_领奖"|"按钮_领奖.icon"|"按钮_领奖.effect"|"按钮_领奖.红点"|"按钮_领奖.红点.icon"|"按钮_领奖.红点.title"
	|"按钮_客服"|"按钮_客服.icon"|"按钮_客服.effect"|"按钮_客服.红点"|"按钮_客服.红点.icon"|"按钮_客服.红点.title"
	|"按钮_小贴士"|"按钮_小贴士.icon"|"按钮_小贴士.effect"|"按钮_小贴士.红点"|"按钮_小贴士.红点.icon"|"按钮_小贴士.红点.title"
	|"按钮_录频"|"按钮_录频.icon"|"按钮_录频.effect"|"按钮_录频.红点"|"按钮_录频.红点.icon"|"按钮_录频.红点.title"
	|"小程序"

type 主界面_战斗__组件_战斗_横_入口列表_播放动画_ctrl =
	|"是"|"否"
type 主界面_战斗__组件_战斗_横_入口列表_录屏_ctrl =
	|""|""
type 主界面_战斗__组件_战斗_横_入口列表_trans =
	|"进入"|"退出"
interface 主界面_战斗__组件_战斗_横_入口列表
{
	com:主界面_战斗__组件_战斗_横_入口列表_com
	ctrl:
	{
	"播放动画":主界面_战斗__组件_战斗_横_入口列表_播放动画_ctrl
	"录屏":主界面_战斗__组件_战斗_横_入口列表_录屏_ctrl
	}
	trans:主界面_战斗__组件_战斗_横_入口列表_trans
}
type 主界面_战斗__组件_战斗_快速扫荡_com =
	|"按钮_快速扫荡"|"按钮_快速扫荡.icon"|"按钮_快速扫荡.title"|"按钮_快速扫荡.com_rd"|"按钮_快速扫荡.com_rd.icon"|"按钮_快速扫荡.com_rd.title"
	|"文本_快速扫荡章节"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

interface 主界面_战斗__组件_战斗_快速扫荡
{
	com:主界面_战斗__组件_战斗_快速扫荡_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 主界面_战斗__组件_战斗_关卡详情背景
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_战斗__组件_战斗_关卡详情奖励_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 主界面_战斗__组件_战斗_关卡详情奖励
{
	com:主界面_战斗__组件_战斗_关卡详情奖励_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_战斗__组件_战斗_关卡详情_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"bg"
	|"按钮_疑问"|"按钮_疑问.icon"|"按钮_疑问.com_rd"|"按钮_疑问.com_rd.icon"|"按钮_疑问.com_rd.title"
	|"btn_close"
	|"list_buff"
	|"list_monster"
	|"怪物"
	|"list_rewards"
	|"掉落奖励"
	|"完美通关人数"
	|"文本_完美通关人数"
	|"mid"

type 主界面_战斗__组件_战斗_关卡详情_当前是否卡住_ctrl =
	|"否"|"是"
interface 主界面_战斗__组件_战斗_关卡详情
{
	com:主界面_战斗__组件_战斗_关卡详情_com
	ctrl:
	{
	"当前是否卡住":主界面_战斗__组件_战斗_关卡详情_当前是否卡住_ctrl
	}
	trans:never
}
type 主界面_战斗__组件_战斗_关卡怪物buff_com =
	|"desc"

interface 主界面_战斗__组件_战斗_关卡怪物buff
{
	com:主界面_战斗__组件_战斗_关卡怪物buff_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_战斗__组件_战斗_关卡怪物_com =
	|"icon"

type 主界面_战斗__组件_战斗_关卡怪物_类型_ctrl =
	|"普通"|"精英"|"首领"
interface 主界面_战斗__组件_战斗_关卡怪物
{
	com:主界面_战斗__组件_战斗_关卡怪物_com
	ctrl:
	{
	"类型":主界面_战斗__组件_战斗_关卡怪物_类型_ctrl
	}
	trans:never
}
type 主界面_战斗__组件_战斗_主界面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"组件_章节选择"|"组件_章节选择.list"|"组件_章节选择.按钮_详情"|"组件_章节选择.按钮_详情.icon"|"组件_章节选择.按钮_详情.com_rd"|"组件_章节选择.按钮_详情.com_rd.icon"|"组件_章节选择.按钮_详情.com_rd.title"|"组件_章节选择.文本_章节"|"组件_章节选择.章节"|"组件_章节选择.按钮_左"|"组件_章节选择.按钮_左.icon"|"组件_章节选择.按钮_左.com_rd"|"组件_章节选择.按钮_左.com_rd.icon"|"组件_章节选择.按钮_左.com_rd.title"|"组件_章节选择.按钮_右"|"组件_章节选择.按钮_右.icon"|"组件_章节选择.按钮_右.com_rd"|"组件_章节选择.按钮_右.com_rd.icon"|"组件_章节选择.按钮_右.com_rd.title"|"组件_章节选择.bg"|"组件_章节选择.文本_坚守时间"|"组件_章节选择.文本_城墙保存"|"组件_章节选择.节点情况"|"组件_章节选择.节点卷轴"|"组件_章节选择.进度条"|"组件_章节选择.进度条.bar"|"组件_章节选择.节点1"|"组件_章节选择.节点1.icon"|"组件_章节选择.节点1.title"|"组件_章节选择.节点1.comStar1"|"组件_章节选择.节点1.comStar2"|"组件_章节选择.节点1.comStar3"|"组件_章节选择.节点1.com_rd"|"组件_章节选择.节点1.com_rd.icon"|"组件_章节选择.节点1.com_rd.title"|"组件_章节选择.节点2"|"组件_章节选择.节点2.icon"|"组件_章节选择.节点2.title"|"组件_章节选择.节点2.comStar1"|"组件_章节选择.节点2.comStar2"|"组件_章节选择.节点2.comStar3"|"组件_章节选择.节点2.com_rd"|"组件_章节选择.节点2.com_rd.icon"|"组件_章节选择.节点2.com_rd.title"|"组件_章节选择.节点3"|"组件_章节选择.节点3.icon"|"组件_章节选择.节点3.title"|"组件_章节选择.节点3.comStar1"|"组件_章节选择.节点3.comStar2"|"组件_章节选择.节点3.comStar3"|"组件_章节选择.节点3.com_rd"|"组件_章节选择.节点3.com_rd.icon"|"组件_章节选择.节点3.com_rd.title"|"组件_章节选择.节点4"|"组件_章节选择.节点4.icon"|"组件_章节选择.节点4.title"|"组件_章节选择.节点4.comStar1"|"组件_章节选择.节点4.comStar2"|"组件_章节选择.节点4.comStar3"|"组件_章节选择.节点4.com_rd"|"组件_章节选择.节点4.com_rd.icon"|"组件_章节选择.节点4.com_rd.title"|"组件_章节选择.节点5"|"组件_章节选择.节点5.icon"|"组件_章节选择.节点5.title"|"组件_章节选择.节点5.comStar1"|"组件_章节选择.节点5.comStar2"|"组件_章节选择.节点5.comStar3"|"组件_章节选择.节点5.com_rd"|"组件_章节选择.节点5.com_rd.icon"|"组件_章节选择.节点5.com_rd.title"|"组件_章节选择.节点"|"组件_章节选择.tips"|"组件_章节选择.快速扫荡"|"组件_章节选择.快速扫荡.按钮_快速扫荡"|"组件_章节选择.快速扫荡.按钮_快速扫荡.icon"|"组件_章节选择.快速扫荡.按钮_快速扫荡.title"|"组件_章节选择.快速扫荡.按钮_快速扫荡.com_rd"|"组件_章节选择.快速扫荡.按钮_快速扫荡.com_rd.icon"|"组件_章节选择.快速扫荡.按钮_快速扫荡.com_rd.title"|"组件_章节选择.快速扫荡.文本_快速扫荡章节"|"组件_章节选择.快速扫荡.com_rd"|"组件_章节选择.快速扫荡.com_rd.icon"|"组件_章节选择.快速扫荡.com_rd.title"|"组件_章节选择.进入游戏"|"组件_章节选择.进入游戏.按钮_进入游戏"|"组件_章节选择.进入游戏.按钮_进入游戏.icon"|"组件_章节选择.进入游戏.按钮_进入游戏.title"|"组件_章节选择.进入游戏.按钮_进入游戏.com_rd"|"组件_章节选择.进入游戏.按钮_进入游戏.com_rd.icon"|"组件_章节选择.进入游戏.按钮_进入游戏.com_rd.title"|"组件_章节选择.进入游戏.icon_res"|"组件_章节选择.进入游戏.文本_体力消耗"|"组件_章节选择.章节宝箱"|"组件_章节选择.章节宝箱.按钮_章节宝箱"|"组件_章节选择.章节宝箱.按钮_章节宝箱.icon"|"组件_章节选择.章节宝箱.按钮_章节宝箱.title"|"组件_章节选择.章节宝箱.按钮_章节宝箱.com_rd"|"组件_章节选择.章节宝箱.按钮_章节宝箱.com_rd.icon"|"组件_章节选择.章节宝箱.按钮_章节宝箱.com_rd.title"|"组件_章节选择.章节宝箱.com_rd"|"组件_章节选择.章节宝箱.com_rd.icon"|"组件_章节选择.章节宝箱.com_rd.title"|"组件_章节选择.章节宝箱.文本_章节宝箱星数"
	|"组件_按钮组左"|"组件_按钮组左.list"
	|"组件_按钮组右"|"组件_按钮组右.list"
	|"组件_按钮组顶部"|"组件_按钮组顶部.遮罩"|"组件_按钮组顶部.list"|"组件_按钮组顶部.按钮_领奖"|"组件_按钮组顶部.按钮_领奖.icon"|"组件_按钮组顶部.按钮_领奖.effect"|"组件_按钮组顶部.按钮_领奖.红点"|"组件_按钮组顶部.按钮_领奖.红点.icon"|"组件_按钮组顶部.按钮_领奖.红点.title"|"组件_按钮组顶部.按钮_客服"|"组件_按钮组顶部.按钮_客服.icon"|"组件_按钮组顶部.按钮_客服.effect"|"组件_按钮组顶部.按钮_客服.红点"|"组件_按钮组顶部.按钮_客服.红点.icon"|"组件_按钮组顶部.按钮_客服.红点.title"|"组件_按钮组顶部.按钮_小贴士"|"组件_按钮组顶部.按钮_小贴士.icon"|"组件_按钮组顶部.按钮_小贴士.effect"|"组件_按钮组顶部.按钮_小贴士.红点"|"组件_按钮组顶部.按钮_小贴士.红点.icon"|"组件_按钮组顶部.按钮_小贴士.红点.title"|"组件_按钮组顶部.按钮_录频"|"组件_按钮组顶部.按钮_录频.icon"|"组件_按钮组顶部.按钮_录频.effect"|"组件_按钮组顶部.按钮_录频.红点"|"组件_按钮组顶部.按钮_录频.红点.icon"|"组件_按钮组顶部.按钮_录频.红点.title"|"组件_按钮组顶部.小程序"
	|"按钮_展开"|"按钮_展开.icon"|"按钮_展开.title"|"按钮_展开.com_rd"|"按钮_展开.com_rd.icon"|"按钮_展开.com_rd.title"

type 主界面_战斗__组件_战斗_主界面_显示顶部菜单_ctrl =
	|"是"|"否"
interface 主界面_战斗__组件_战斗_主界面
{
	com:主界面_战斗__组件_战斗_主界面_com
	ctrl:
	{
	"显示顶部菜单":主界面_战斗__组件_战斗_主界面_显示顶部菜单_ctrl
	}
	trans:never
}
type 主界面_战斗__特效_战斗_节点选中_新_trans =
	|"t0"
interface 主界面_战斗__特效_战斗_节点选中_新
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:主界面_战斗__特效_战斗_节点选中_新_trans
}
type 主界面_战斗__特效_战斗_节点选中_trans =
	|"t0"
interface 主界面_战斗__特效_战斗_节点选中
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:主界面_战斗__特效_战斗_节点选中_trans
}
type 主界面_战斗__特效_战斗_宝箱可领取_trans =
	|"t0"
interface 主界面_战斗__特效_战斗_宝箱可领取
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:主界面_战斗__特效_战斗_宝箱可领取_trans
}
type 主界面_战斗__按钮_战斗_节点宝箱_com =
	|"特效"
	|"icon"
	|"iconOpen"
	|"title"

type 主界面_战斗__按钮_战斗_节点宝箱_状态_ctrl =
	|"未达成"|"可领取"|"已领取"
type 主界面_战斗__按钮_战斗_节点宝箱_类型_ctrl =
	|"低"|"中"|"高"
interface 主界面_战斗__按钮_战斗_节点宝箱
{
	com:主界面_战斗__按钮_战斗_节点宝箱_com
	ctrl:
	{
	"状态":主界面_战斗__按钮_战斗_节点宝箱_状态_ctrl
	"类型":主界面_战斗__按钮_战斗_节点宝箱_类型_ctrl
	}
	trans:never
}
type 主界面_战斗__按钮_战斗_节点_com =
	|"icon"
	|"title"
	|"comStar1"
	|"comStar2"
	|"comStar3"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 主界面_战斗__按钮_战斗_节点_选中_ctrl =
	|"否"|"是"
type 主界面_战斗__按钮_战斗_节点_已解锁_ctrl =
	|"是"|"否"
type 主界面_战斗__按钮_战斗_节点_星数_ctrl =
	|"0"|"1"|"2"|"3"
interface 主界面_战斗__按钮_战斗_节点
{
	com:主界面_战斗__按钮_战斗_节点_com
	ctrl:
	{
	"选中":主界面_战斗__按钮_战斗_节点_选中_ctrl
	"已解锁":主界面_战斗__按钮_战斗_节点_已解锁_ctrl
	"星数":主界面_战斗__按钮_战斗_节点_星数_ctrl
	}
	trans:never
}
type 主界面_战斗__按钮_战斗_功能入口90像素_com =
	|"控制大小的"
	|"icon"
	|"effect"
	|"红点"|"红点.icon"|"红点.title"
	|"文本_倒计时"

type 主界面_战斗__按钮_战斗_功能入口90像素_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
type 主界面_战斗__按钮_战斗_功能入口90像素_显示特效_ctrl =
	|"否"|"是"
type 主界面_战斗__按钮_战斗_功能入口90像素_倒计时_ctrl =
	|"有"|"无"
interface 主界面_战斗__按钮_战斗_功能入口90像素
{
	com:主界面_战斗__按钮_战斗_功能入口90像素_com
	ctrl:
	{
	"button":主界面_战斗__按钮_战斗_功能入口90像素_button_ctrl
	"显示特效":主界面_战斗__按钮_战斗_功能入口90像素_显示特效_ctrl
	"倒计时":主界面_战斗__按钮_战斗_功能入口90像素_倒计时_ctrl
	}
	trans:never
}
type 主界面_战斗__按钮_战斗_功能入口70像素_com =
	|"icon"
	|"effect"
	|"红点"|"红点.icon"|"红点.title"

type 主界面_战斗__按钮_战斗_功能入口70像素_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
type 主界面_战斗__按钮_战斗_功能入口70像素_显示特效_ctrl =
	|"否"|"是"
interface 主界面_战斗__按钮_战斗_功能入口70像素
{
	com:主界面_战斗__按钮_战斗_功能入口70像素_com
	ctrl:
	{
	"button":主界面_战斗__按钮_战斗_功能入口70像素_button_ctrl
	"显示特效":主界面_战斗__按钮_战斗_功能入口70像素_显示特效_ctrl
	}
	trans:never
}
type 主界面_商店__进度条_灵宠宝箱_com =
	|"bar"

interface 主界面_商店__进度条_灵宠宝箱
{
	com:主界面_商店__进度条_灵宠宝箱_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_商店__组件_特效_稀有宝箱_trans =
	|"t0"|"t1"
interface 主界面_商店__组件_特效_稀有宝箱
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:主界面_商店__组件_特效_稀有宝箱_trans
}
type 主界面_商店__组件_特效_史诗宝箱_trans =
	|"t0"|"t1"
interface 主界面_商店__组件_特效_史诗宝箱
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:主界面_商店__组件_特效_史诗宝箱_trans
}
type 主界面_商店__组件_灵宠_项_com =
	|"icon"
	|"组件_系别"
	|"文本_名字"
	|"文本_等级"

type 主界面_商店__组件_灵宠_项_品质_ctrl =
	|"白"|"绿"|"蓝"|"紫"|"橙"|"红"|"金"
type 主界面_商店__组件_灵宠_项_星级_ctrl =
	|"0"|"1"|"2"|"3"
type 主界面_商店__组件_灵宠_项_选中_ctrl =
	|"否"|"是"
interface 主界面_商店__组件_灵宠_项
{
	com:主界面_商店__组件_灵宠_项_com
	ctrl:
	{
	"品质":主界面_商店__组件_灵宠_项_品质_ctrl
	"星级":主界面_商店__组件_灵宠_项_星级_ctrl
	"选中":主界面_商店__组件_灵宠_项_选中_ctrl
	}
	trans:never
}
type 主界面_商店__组件_商店_页签_com =
	|"icon"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 主界面_商店__组件_商店_页签_选中_ctrl =
	|"否"|"是"
type 主界面_商店__组件_商店_页签_测试_ctrl =
	|"否"|"是"
interface 主界面_商店__组件_商店_页签
{
	com:主界面_商店__组件_商店_页签_com
	ctrl:
	{
	"选中":主界面_商店__组件_商店_页签_选中_ctrl
	"测试":主界面_商店__组件_商店_页签_测试_ctrl
	}
	trans:never
}
type 主界面_商店__组件_商店_金币页面item_com =
	|"text_name"
	|"icon"
	|"文本_折扣"
	|"btn_free"|"btn_free.icon"|"btn_free.icon_res"|"btn_free.title"|"btn_free.com_rd"|"btn_free.com_rd.icon"|"btn_free.com_rd.title"
	|"text_cd"
	|"btn_ad"|"btn_ad.icon"|"btn_ad.icon_res"|"btn_ad.title"|"btn_ad.com_rd"|"btn_ad.com_rd.icon"|"btn_ad.com_rd.title"
	|"btn_buy"|"btn_buy.icon"|"btn_buy.icon_res"|"btn_buy.title"|"btn_buy.com_rd"|"btn_buy.com_rd.icon"|"btn_buy.com_rd.title"

type 主界面_商店__组件_商店_金币页面item_状态_ctrl =
	|"免费"|"广告"|"冷却中"|"可购买"|"售空"
type 主界面_商店__组件_商店_金币页面item_折扣_ctrl =
	|"否"|"是"
interface 主界面_商店__组件_商店_金币页面item
{
	com:主界面_商店__组件_商店_金币页面item_com
	ctrl:
	{
	"状态":主界面_商店__组件_商店_金币页面item_状态_ctrl
	"折扣":主界面_商店__组件_商店_金币页面item_折扣_ctrl
	}
	trans:never
}
type 主界面_商店__组件_商店_金币页面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"装饰"
	|"list"

type 主界面_商店__组件_商店_金币页面_免费_ctrl =
	|"否"|"是"
interface 主界面_商店__组件_商店_金币页面
{
	com:主界面_商店__组件_商店_金币页面_com
	ctrl:
	{
	"免费":主界面_商店__组件_商店_金币页面_免费_ctrl
	}
	trans:never
}
type 主界面_商店__组件_商店_资源项_com =
	|"text_name"
	|"com_item"|"com_item.ui看效果用的"
	|"text_remainTime"
	|"组件_消耗"|"组件_消耗.icon"|"组件_消耗.title"|"组件_消耗.com_rd"|"组件_消耗.com_rd.icon"|"组件_消耗.com_rd.title"
	|"btn_ad"|"btn_ad.icon"|"btn_ad.title"|"btn_ad.com_rd"|"btn_ad.com_rd.icon"|"btn_ad.com_rd.title"

type 主界面_商店__组件_商店_资源项_限购_ctrl =
	|"否"|"是"
type 主界面_商店__组件_商店_资源项_售空_ctrl =
	|"否"|"是"
type 主界面_商店__组件_商店_资源项_类型_ctrl =
	|"广告"|"购买"
interface 主界面_商店__组件_商店_资源项
{
	com:主界面_商店__组件_商店_资源项_com
	ctrl:
	{
	"限购":主界面_商店__组件_商店_资源项_限购_ctrl
	"售空":主界面_商店__组件_商店_资源项_售空_ctrl
	"类型":主界面_商店__组件_商店_资源项_类型_ctrl
	}
	trans:never
}
type 主界面_商店__组件_商店_资源页面item_com =
	|"com1"|"com1.text_name"|"com1.com_item"|"com1.com_item.ui看效果用的"|"com1.text_remainTime"|"com1.组件_消耗"|"com1.组件_消耗.icon"|"com1.组件_消耗.title"|"com1.组件_消耗.com_rd"|"com1.组件_消耗.com_rd.icon"|"com1.组件_消耗.com_rd.title"|"com1.btn_ad"|"com1.btn_ad.icon"|"com1.btn_ad.title"|"com1.btn_ad.com_rd"|"com1.btn_ad.com_rd.icon"|"com1.btn_ad.com_rd.title"
	|"com2"|"com2.text_name"|"com2.com_item"|"com2.com_item.ui看效果用的"|"com2.text_remainTime"|"com2.组件_消耗"|"com2.组件_消耗.icon"|"com2.组件_消耗.title"|"com2.组件_消耗.com_rd"|"com2.组件_消耗.com_rd.icon"|"com2.组件_消耗.com_rd.title"|"com2.btn_ad"|"com2.btn_ad.icon"|"com2.btn_ad.title"|"com2.btn_ad.com_rd"|"com2.btn_ad.com_rd.icon"|"com2.btn_ad.com_rd.title"
	|"com3"|"com3.text_name"|"com3.com_item"|"com3.com_item.ui看效果用的"|"com3.text_remainTime"|"com3.组件_消耗"|"com3.组件_消耗.icon"|"com3.组件_消耗.title"|"com3.组件_消耗.com_rd"|"com3.组件_消耗.com_rd.icon"|"com3.组件_消耗.com_rd.title"|"com3.btn_ad"|"com3.btn_ad.icon"|"com3.btn_ad.title"|"com3.btn_ad.com_rd"|"com3.btn_ad.com_rd.icon"|"com3.btn_ad.com_rd.title"

type 主界面_商店__组件_商店_资源页面item_商品数量_ctrl =
	|"1"|"2"|"3"
interface 主界面_商店__组件_商店_资源页面item
{
	com:主界面_商店__组件_商店_资源页面item_com
	ctrl:
	{
	"商品数量":主界面_商店__组件_商店_资源页面item_商品数量_ctrl
	}
	trans:never
}
type 主界面_商店__组件_商店_资源页面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"list"

interface 主界面_商店__组件_商店_资源页面
{
	com:主界面_商店__组件_商店_资源页面_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_商店__组件_商店_菜单栏_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"list"

interface 主界面_商店__组件_商店_菜单栏
{
	com:主界面_商店__组件_商店_菜单栏_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
interface 主界面_商店__组件_商店_背景
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_商店__组件_商店_灵宠页面_com =
	|"组件_通用_全面屏适配"
	|"组件_特效1"
	|"进度条_宝箱"|"进度条_宝箱.bar"
	|"组件_宝箱1"|"组件_宝箱1.按钮_宝箱"|"组件_宝箱1.按钮_宝箱.com_rd"|"组件_宝箱1.按钮_宝箱.com_rd.icon"|"组件_宝箱1.按钮_宝箱.com_rd.title"|"组件_宝箱1.文本_数量"
	|"组件_宝箱2"|"组件_宝箱2.按钮_宝箱"|"组件_宝箱2.按钮_宝箱.com_rd"|"组件_宝箱2.按钮_宝箱.com_rd.icon"|"组件_宝箱2.按钮_宝箱.com_rd.title"|"组件_宝箱2.文本_数量"
	|"btn_ad"|"btn_ad.icon"|"btn_ad.title"|"btn_ad.com_rd"|"btn_ad.com_rd.icon"|"btn_ad.com_rd.title"
	|"btn_buy"|"btn_buy.icon"|"btn_buy.title"|"btn_buy.com_rd"|"btn_buy.com_rd.icon"|"btn_buy.com_rd.title"
	|"btn_buy10"|"btn_buy10.icon"|"btn_buy10.title"|"btn_buy10.com_rd"|"btn_buy10.com_rd.icon"|"btn_buy10.com_rd.title"
	|"文本_剩余次数"
	|"按钮_提示"
	|"组件_特效2"

type 主界面_商店__组件_商店_灵宠页面_广告_ctrl =
	|"无"|"有"
interface 主界面_商店__组件_商店_灵宠页面
{
	com:主界面_商店__组件_商店_灵宠页面_com
	ctrl:
	{
	"广告":主界面_商店__组件_商店_灵宠页面_广告_ctrl
	}
	trans:never
}
type 主界面_商店__组件_商店_灵宠自选宝箱_com =
	|"list"
	|"按钮_关闭"
	|"按钮_取消"|"按钮_取消.icon"|"按钮_取消.title"|"按钮_取消.com_rd"|"按钮_取消.com_rd.icon"|"按钮_取消.com_rd.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"

interface 主界面_商店__组件_商店_灵宠自选宝箱
{
	com:主界面_商店__组件_商店_灵宠自选宝箱_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_商店__组件_商店_灵宠宝箱_com =
	|"按钮_宝箱"|"按钮_宝箱.com_rd"|"按钮_宝箱.com_rd.icon"|"按钮_宝箱.com_rd.title"
	|"文本_数量"

interface 主界面_商店__组件_商店_灵宠宝箱
{
	com:主界面_商店__组件_商店_灵宠宝箱_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_商店__组件_商店_开宝箱item_com =
	|"文本"

interface 主界面_商店__组件_商店_开宝箱item
{
	com:主界面_商店__组件_商店_开宝箱item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_商店__组件_商店_开宝箱_com =
	|"btn_close"
	|"icon"
	|"按钮_1次"|"按钮_1次.icon"|"按钮_1次.title"|"按钮_1次.com_rd"|"按钮_1次.com_rd.icon"|"按钮_1次.com_rd.title"
	|"按钮_10次"|"按钮_10次.icon"|"按钮_10次.title"|"按钮_10次.com_rd"|"按钮_10次.com_rd.icon"|"按钮_10次.com_rd.title"
	|"list"

type 主界面_商店__组件_商店_开宝箱_类型_ctrl =
	|"普通"|"高级"
interface 主界面_商店__组件_商店_开宝箱
{
	com:主界面_商店__组件_商店_开宝箱_com
	ctrl:
	{
	"类型":主界面_商店__组件_商店_开宝箱_类型_ctrl
	}
	trans:never
}
type 主界面_商店__组件_商店_宝石页面item_com =
	|"bg"
	|"icon"
	|"icon_name"
	|"text_remainingTimes"
	|"title"
	|"btn_ad"|"btn_ad.icon"|"btn_ad.title"|"btn_ad.com_rd"|"btn_ad.com_rd.icon"|"btn_ad.com_rd.title"
	|"btn_buy"|"btn_buy.icon"|"btn_buy.title"|"btn_buy.com_rd"|"btn_buy.com_rd.icon"|"btn_buy.com_rd.title"
	|"按钮组"

type 主界面_商店__组件_商店_宝石页面item_有无广告_ctrl =
	|"有"|"无"
type 主界面_商店__组件_商店_宝石页面item_品质_ctrl =
	|"低级"|"高级"
interface 主界面_商店__组件_商店_宝石页面item
{
	com:主界面_商店__组件_商店_宝石页面item_com
	ctrl:
	{
	"有无广告":主界面_商店__组件_商店_宝石页面item_有无广告_ctrl
	"品质":主界面_商店__组件_商店_宝石页面item_品质_ctrl
	}
	trans:never
}
type 主界面_商店__组件_商店_宝石页面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"list"

interface 主界面_商店__组件_商店_宝石页面
{
	com:主界面_商店__组件_商店_宝石页面_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_商店__组件_商店_主界面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"panel_bg"
	|"text_tips"

interface 主界面_商店__组件_商店_主界面
{
	com:主界面_商店__组件_商店_主界面_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 主界面_商店__按钮_商店_金币购买_com =
	|"icon"
	|"icon_res"
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 主界面_商店__按钮_商店_金币购买_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface 主界面_商店__按钮_商店_金币购买
{
	com:主界面_商店__按钮_商店_金币购买_com
	ctrl:
	{
	"button":主界面_商店__按钮_商店_金币购买_button_ctrl
	}
	trans:never
}
type 主界面_商店__按钮_商店_通用_com =
	|"icon"
	|"组件_红点"|"组件_红点.icon"|"组件_红点.title"

type 主界面_商店__按钮_商店_通用_trans =
	|"t0"
interface 主界面_商店__按钮_商店_通用
{
	com:主界面_商店__按钮_商店_通用_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:主界面_商店__按钮_商店_通用_trans
}
interface 个人信息__组件_空
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 个人信息__组件_个人信息_装备展示item_com =
	|"com_goods"|"com_goods.ui看效果用的"
	|"组件_宝石"|"组件_宝石.com1"|"组件_宝石.com2"|"组件_宝石.com3"|"组件_宝石.com4"|"组件_宝石.com5"

interface 个人信息__组件_个人信息_装备展示item
{
	com:个人信息__组件_个人信息_装备展示item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 个人信息__组件_个人信息_更换昵称界面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"文本_输入姓名"
	|"按钮_免费"|"按钮_免费.icon"|"按钮_免费.title"|"按钮_免费.com_rd"|"按钮_免费.com_rd.icon"|"按钮_免费.com_rd.title"
	|"按钮_确定"|"按钮_确定.icon"|"按钮_确定.title"|"按钮_确定.com_rd"|"按钮_确定.com_rd.icon"|"按钮_确定.com_rd.title"
	|"组件_GM开关"
	|"text_tips"
	|"mid"

type 个人信息__组件_个人信息_更换昵称界面_类型_ctrl =
	|"免费"|"付费"
interface 个人信息__组件_个人信息_更换昵称界面
{
	com:个人信息__组件_个人信息_更换昵称界面_com
	ctrl:
	{
	"类型":个人信息__组件_个人信息_更换昵称界面_类型_ctrl
	}
	trans:never
}
type 个人信息__组件_个人信息_更换头像界面_com =
	|"组件_通用_全面屏适配"
	|"组件_通用_全面屏适配_延展"
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"com_head"|"com_head.icon"
	|"text_desc"
	|"list"
	|"btn_confirm"|"btn_confirm.icon"|"btn_confirm.title"|"btn_confirm.com_rd"|"btn_confirm.com_rd.icon"|"btn_confirm.com_rd.title"
	|"mid"

interface 个人信息__组件_个人信息_更换头像界面
{
	com:个人信息__组件_个人信息_更换头像界面_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 个人信息__组件_个人信息_更换头像item_com =
	|"com_head"|"com_head.icon"
	|"select"

type 个人信息__组件_个人信息_更换头像item_选中_ctrl =
	|"否"|"是"
type 个人信息__组件_个人信息_更换头像item_是否解锁_ctrl =
	|"否"|"是"
interface 个人信息__组件_个人信息_更换头像item
{
	com:个人信息__组件_个人信息_更换头像item_com
	ctrl:
	{
	"选中":个人信息__组件_个人信息_更换头像item_选中_ctrl
	"是否解锁":个人信息__组件_个人信息_更换头像item_是否解锁_ctrl
	}
	trans:never
}
type 个人信息__组件_个人信息_主界面_com =
	|"组件_通用_全面屏适配"
	|"panel_bg"|"panel_bg.title"|"panel_bg.按钮_关闭"
	|"组件_位置"
	|"com_head"|"com_head.icon"
	|"btn_changeHead"|"btn_changeHead.title"|"btn_changeHead.com_rd"|"btn_changeHead.com_rd.icon"|"btn_changeHead.com_rd.title"
	|"head"
	|"text_name"
	|"btn_rename"|"btn_rename.icon"|"btn_rename.com_rd"|"btn_rename.com_rd.icon"|"btn_rename.com_rd.title"
	|"name"
	|"text_level"
	|"level"
	|"经验值_进度"|"经验值_进度.bar"|"经验值_进度.title"
	|"text_uid"
	|"uid"
	|"text_serverid"
	|"server"
	|"list"
	|"mid"
	|"btn_logOut"|"btn_logOut.icon"|"btn_logOut.title"|"btn_logOut.com_rd"|"btn_logOut.com_rd.icon"|"btn_logOut.com_rd.title"
	|"btn_exit"|"btn_exit.icon"|"btn_exit.title"|"btn_exit.com_rd"|"btn_exit.com_rd.icon"|"btn_exit.com_rd.title"
	|"btn_zhuxiao"|"btn_zhuxiao.icon"|"btn_zhuxiao.title"|"btn_zhuxiao.com_rd"|"btn_zhuxiao.com_rd.icon"|"btn_zhuxiao.com_rd.title"

type 个人信息__组件_个人信息_主界面_自己_ctrl =
	|"否"|"是"
type 个人信息__组件_个人信息_主界面_功能按钮_ctrl =
	|"无"|"只有注销"|"注销和退出"
interface 个人信息__组件_个人信息_主界面
{
	com:个人信息__组件_个人信息_主界面_com
	ctrl:
	{
	"自己":个人信息__组件_个人信息_主界面_自己_ctrl
	"功能按钮":个人信息__组件_个人信息_主界面_功能按钮_ctrl
	}
	trans:never
}
type 七日狂欢__进度条_七日狂欢_积分_com =
	|"bar"

interface 七日狂欢__进度条_七日狂欢_积分
{
	com:七日狂欢__进度条_七日狂欢_积分_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 七日狂欢__组件_特效_七日狂欢当前天_trans =
	|"t0"
interface 七日狂欢__组件_特效_七日狂欢当前天
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:七日狂欢__组件_特效_七日狂欢当前天_trans
}
interface 七日狂欢__组件_七日狂欢_背景
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 七日狂欢__组件_七日狂欢_宝箱item_com =
	|"btn_box"
	|"title"

interface 七日狂欢__组件_七日狂欢_宝箱item
{
	com:七日狂欢__组件_七日狂欢_宝箱item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 七日狂欢__组件_七日狂欢_主界面item_奖励_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface 七日狂欢__组件_七日狂欢_主界面item_奖励
{
	com:七日狂欢__组件_七日狂欢_主界面item_奖励_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type 七日狂欢__组件_七日狂欢_主界面item_com =
	|"text_title"
	|"text_progress"
	|"list"
	|"按钮_未完成"|"按钮_未完成.title"|"按钮_未完成.com_rd"|"按钮_未完成.com_rd.icon"|"按钮_未完成.com_rd.title"
	|"按钮_前往"|"按钮_前往.title"|"按钮_前往.com_rd"|"按钮_前往.com_rd.icon"|"按钮_前往.com_rd.title"
	|"按钮_领取"|"按钮_领取.title"|"按钮_领取.com_rd"|"按钮_领取.com_rd.icon"|"按钮_领取.com_rd.title"
	|"任务状态"
	|"按钮_免费"|"按钮_免费.title"|"按钮_免费.com_rd"|"按钮_免费.com_rd.icon"|"按钮_免费.com_rd.title"
	|"按钮_购买"|"按钮_购买.icon"|"按钮_购买.title"|"按钮_购买.com_rd"|"按钮_购买.com_rd.icon"|"按钮_购买.com_rd.title"
	|"text_zhe"
	|"折扣"
	|"购买状态"

type 七日狂欢__组件_七日狂欢_主界面item_任务状态_ctrl =
	|"未完成"|"可前往"|"可领取"|"已领取"
type 七日狂欢__组件_七日狂欢_主界面item_类型_ctrl =
	|"任务"|"购买"
type 七日狂欢__组件_七日狂欢_主界面item_购买状态_ctrl =
	|"免费"|"可购买"|"已售空"
type 七日狂欢__组件_七日狂欢_主界面item_有无折扣_ctrl =
	|"无"|"有"
interface 七日狂欢__组件_七日狂欢_主界面item
{
	com:七日狂欢__组件_七日狂欢_主界面item_com
	ctrl:
	{
	"任务状态":七日狂欢__组件_七日狂欢_主界面item_任务状态_ctrl
	"类型":七日狂欢__组件_七日狂欢_主界面item_类型_ctrl
	"购买状态":七日狂欢__组件_七日狂欢_主界面item_购买状态_ctrl
	"有无折扣":七日狂欢__组件_七日狂欢_主界面item_有无折扣_ctrl
	}
	trans:never
}
type 七日狂欢__组件_七日狂欢_主界面_com =
	|"bg"
	|"btn_close"
	|"text_time"
	|"剩余时间"
	|"btn_day1"|"btn_day1.selectDay"|"btn_day1.icon"|"btn_day1.com_rd"|"btn_day1.com_rd.icon"|"btn_day1.com_rd.title"
	|"btn_day2"|"btn_day2.selectDay"|"btn_day2.icon"|"btn_day2.com_rd"|"btn_day2.com_rd.icon"|"btn_day2.com_rd.title"
	|"btn_day3"|"btn_day3.selectDay"|"btn_day3.icon"|"btn_day3.com_rd"|"btn_day3.com_rd.icon"|"btn_day3.com_rd.title"
	|"btn_day5"|"btn_day5.selectDay"|"btn_day5.icon"|"btn_day5.com_rd"|"btn_day5.com_rd.icon"|"btn_day5.com_rd.title"
	|"btn_day6"|"btn_day6.selectDay"|"btn_day6.icon"|"btn_day6.com_rd"|"btn_day6.com_rd.icon"|"btn_day6.com_rd.title"
	|"btn_day4"|"btn_day4.selectDay"|"btn_day4.icon"|"btn_day4.com_rd"|"btn_day4.com_rd.icon"|"btn_day4.com_rd.title"
	|"btn_day7"|"btn_day7.selectDay"|"btn_day7.icon"|"btn_day7.com_rd"|"btn_day7.com_rd.icon"|"btn_day7.com_rd.title"
	|"天数按钮"
	|"list_tab"
	|"list"
	|"text_point"
	|"当前积分"
	|"进度条_积分"|"进度条_积分.bar"
	|"list_box"
	|"mid"

type 七日狂欢__组件_七日狂欢_主界面_第几天_ctrl =
	|"1"|"2"|"3"|"4"|"5"|"6"|"7"
interface 七日狂欢__组件_七日狂欢_主界面
{
	com:七日狂欢__组件_七日狂欢_主界面_com
	ctrl:
	{
	"第几天":七日狂欢__组件_七日狂欢_主界面_第几天_ctrl
	}
	trans:never
}
type 七日狂欢__特效_七日狂欢_宝箱可领取_trans =
	|"t0"
interface 七日狂欢__特效_七日狂欢_宝箱可领取
{
	com:never
	ctrl:
	{
	[key in never]:never;
	}
	trans:七日狂欢__特效_七日狂欢_宝箱可领取_trans
}
type 七日狂欢__按钮_七日狂欢_页签_com =
	|"title"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 七日狂欢__按钮_七日狂欢_页签_button_ctrl =
	|"up"|"down"
interface 七日狂欢__按钮_七日狂欢_页签
{
	com:七日狂欢__按钮_七日狂欢_页签_com
	ctrl:
	{
	"button":七日狂欢__按钮_七日狂欢_页签_button_ctrl
	}
	trans:never
}
type 七日狂欢__按钮_七日狂欢_宝箱_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
type 七日狂欢__按钮_七日狂欢_宝箱_状态_ctrl =
	|"未开启"|"可领取"|"开启"
interface 七日狂欢__按钮_七日狂欢_宝箱
{
	com:never
	ctrl:
	{
	"button":七日狂欢__按钮_七日狂欢_宝箱_button_ctrl
	"状态":七日狂欢__按钮_七日狂欢_宝箱_状态_ctrl
	}
	trans:never
}
type 七日狂欢__按钮_七日狂欢_天数_com =
	|"selectDay"
	|"icon"
	|"com_rd"|"com_rd.icon"|"com_rd.title"

type 七日狂欢__按钮_七日狂欢_天数_button_ctrl =
	|"up"|"down"
type 七日狂欢__按钮_七日狂欢_天数_状态_ctrl =
	|"开启"|"未开启"
interface 七日狂欢__按钮_七日狂欢_天数
{
	com:七日狂欢__按钮_七日狂欢_天数_com
	ctrl:
	{
	"button":七日狂欢__按钮_七日狂欢_天数_button_ctrl
	"状态":七日狂欢__按钮_七日狂欢_天数_状态_ctrl
	}
	trans:never
}
type GM__组件_缓存池项_com =
	|"text_desc"
	|"text_name"

interface GM__组件_缓存池项
{
	com:GM__组件_缓存池项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type GM__组件_缓存池列表_com =
	|"text_desc"
	|"list"

interface GM__组件_缓存池列表
{
	com:GM__组件_缓存池列表_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type GM__组件_界面_二级框_com =
	|"title"
	|"btn_close"

type GM__组件_界面_二级框_显示关闭_ctrl =
	|"是"|"否"
interface GM__组件_界面_二级框
{
	com:GM__组件_界面_二级框_com
	ctrl:
	{
	"显示关闭":GM__组件_界面_二级框_显示关闭_ctrl
	}
	trans:never
}
type GM__组件_测试弹窗_com =
	|"panel"|"panel.title"|"panel.btn_close"
	|"list"

interface GM__组件_测试弹窗
{
	com:GM__组件_测试弹窗_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type GM__组件_测试多语言_多语言_ctrl =
	|"主干"|"韩语"
interface GM__组件_测试多语言
{
	com:never
	ctrl:
	{
	"多语言":GM__组件_测试多语言_多语言_ctrl
	}
	trans:never
}
type GM__组件_测试Gloader_com =
	|"list"
	|"btn_i_http"|"btn_i_http.title"
	|"btn_u_http"|"btn_u_http.title"
	|"btn_i_ui"|"btn_i_ui.title"
	|"btn_u_ui"|"btn_u_ui.title"
	|"btn_close"|"btn_close.title"

interface GM__组件_测试Gloader
{
	com:GM__组件_测试Gloader_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type GM__组件_测试GObjGoods_item_com =
	|"com_goods"|"com_goods.ui看效果用的"

interface GM__组件_测试GObjGoods_item
{
	com:GM__组件_测试GObjGoods_item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type GM__组件_测试GObjGoods_com =
	|"list"
	|"btn_start"|"btn_start.title"
	|"btn_clean"|"btn_clean.title"
	|"btn_close"|"btn_close.title"

interface GM__组件_测试GObjGoods
{
	com:GM__组件_测试GObjGoods_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type GM__组件_测试GLoader_item_com =
	|"icon"

interface GM__组件_测试GLoader_item
{
	com:GM__组件_测试GLoader_item_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type GM__组件_关闭按钮_button_ctrl =
	|"up"|"down"
interface GM__组件_关闭按钮
{
	com:never
	ctrl:
	{
	"button":GM__组件_关闭按钮_button_ctrl
	}
	trans:never
}
type GM__组件_GM_客户端_com =
	|"按钮_确定"|"按钮_确定.title"
	|"文本_GM"
	|"list"

interface GM__组件_GM_客户端
{
	com:GM__组件_GM_客户端_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type GM__组件_GM_刘海_com =
	|"刘海"

interface GM__组件_GM_刘海
{
	com:GM__组件_GM_刘海_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type GM__组件_GM_入口_com =
	|"空白图形"
	|"按钮_GM"|"按钮_GM.title"
	|"组件_测试多语言"

interface GM__组件_GM_入口
{
	com:GM__组件_GM_入口_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type GM__组件_GM_主界面_com =
	|"com_pub_layer"|"com_pub_layer.title"|"com_pub_layer.btn_close"
	|"按钮_指令"|"按钮_指令.title"
	|"按钮_缓存池列表"|"按钮_缓存池列表.title"
	|"按钮_客户端"|"按钮_客户端.title"
	|"标签_隐藏"|"标签_隐藏.btn"|"标签_隐藏.title"

type GM__组件_GM_主界面_页签_ctrl =
	|"指令"|"缓存池列表"|"客户端"
interface GM__组件_GM_主界面
{
	com:GM__组件_GM_主界面_com
	ctrl:
	{
	"页签":GM__组件_GM_主界面_页签_ctrl
	}
	trans:never
}
type GM__组件_GM_com =
	|"按钮_确定"|"按钮_确定.title"
	|"文本_GM"
	|"list"
	|"按钮_缓存池"|"按钮_缓存池.title"

interface GM__组件_GM
{
	com:GM__组件_GM_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type GM__标签_开关_com =
	|"btn"
	|"title"

interface GM__标签_开关
{
	com:GM__标签_开关_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}
type GM__按钮_页签标题_com =
	|"title"

type GM__按钮_页签标题_button_ctrl =
	|"up"|"down"
interface GM__按钮_页签标题
{
	com:GM__按钮_页签标题_com
	ctrl:
	{
	"button":GM__按钮_页签标题_button_ctrl
	}
	trans:never
}
type GM__按钮_确定_com =
	|"title"

type GM__按钮_确定_button_ctrl =
	|"up"|"down"|"over"|"selectedOver"
interface GM__按钮_确定
{
	com:GM__按钮_确定_com
	ctrl:
	{
	"button":GM__按钮_确定_button_ctrl
	}
	trans:never
}
type GM__按钮_开关_button_ctrl =
	|"up"|"down"
interface GM__按钮_开关
{
	com:never
	ctrl:
	{
	"button":GM__按钮_开关_button_ctrl
	}
	trans:never
}
type GM__GM_项_com =
	|"文本_GM"
	|"文本_说明"

interface GM__GM_项
{
	com:GM__GM_项_com
	ctrl:
	{
	[key in never]:never;
	}
	trans:never
}