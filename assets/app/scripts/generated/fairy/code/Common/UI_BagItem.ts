/** This is an automatically generated class by FairyGUI. Please do not modify it. **/

import * as fgui from 'fairygui-cc';

export default class UI_BagItem extends fgui.GComponent {

	public m_qua!:fgui.Controller;
	public m_qua_2!:fgui.GLoader;
	public m_icon!:fgui.GLoader;
	public static URL:string = "ui://132qvucadobp4f";

	public static createInstance():UI_BagItem {
		return <UI_BagItem>(fgui.UIPackage.createObject("Common", "BagItem"));
	}

	protected onConstruct():void {
		this.m_qua = this.getControllerAt(0);
		this.m_qua_2 = <fgui.GLoader>(this.getChildAt(0));
		this.m_icon = <fgui.GLoader>(this.getChildAt(1));
	}
}
