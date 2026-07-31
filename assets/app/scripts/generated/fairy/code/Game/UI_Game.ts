/** This is an automatically generated class by FairyGUI. Please do not modify it. **/

import * as fgui from 'fairygui-cc';

export default class UI_Game extends fgui.GComponent {

	public m_juese!: fgui.GButton;
	public m_zhongmen!: fgui.GButton;
	public m_shangdian!: fgui.GButton;
	public m_mijing!: fgui.GButton;
	public m_tiaozhan!: fgui.GButton;
	public static URL:string = "ui://1sq7tco7tdk10";

	public static createInstance():UI_Game {
		return <UI_Game>(fgui.UIPackage.createObject("Game", "Game"));
	}

	protected onConstruct():void {
		this.m_juese = <fgui.GButton>(this.getChildAt(4));
		this.m_zhongmen = <fgui.GButton>(this.getChildAt(5));
		this.m_shangdian = <fgui.GButton>(this.getChildAt(6));
		this.m_mijing = <fgui.GButton>(this.getChildAt(7));
		this.m_tiaozhan = <fgui.GButton>(this.getChildAt(8));
	}
}
