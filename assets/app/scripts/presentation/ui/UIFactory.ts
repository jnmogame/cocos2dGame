import {
    Button,
    Color,
    Graphics,
    HorizontalTextAlignment,
    Label,
    Node,
    UITransform,
    Vec3,
    VerticalTextAlignment,
    Widget,
} from 'cc';
import { LifetimeScope } from '../../core/lifecycle/LifetimeScope';

export function createScreen(name: string, color: Color): Node {
    const root = new Node(name);
    root.addComponent(UITransform).setContentSize(960, 640);
    const widget = root.addComponent(Widget);
    widget.isAlignTop = true;
    widget.isAlignBottom = true;
    widget.isAlignLeft = true;
    widget.isAlignRight = true;
    widget.top = 0;
    widget.bottom = 0;
    widget.left = 0;
    widget.right = 0;

    const background = root.addComponent(Graphics);
    background.fillColor = color;
    background.rect(-1000, -1000, 2000, 2000);
    background.fill();
    return root;
}

export function createLabel(
    parent: Node,
    text: string,
    y: number,
    fontSize = 32,
    color = new Color(245, 247, 255, 255),
): Label {
    const node = new Node(`Label:${text}`);
    node.setParent(parent);
    node.setPosition(new Vec3(0, y, 0));
    node.addComponent(UITransform).setContentSize(840, Math.max(72, fontSize * 2));

    const label = node.addComponent(Label);
    label.string = text;
    label.fontSize = fontSize;
    label.lineHeight = Math.round(fontSize * 1.3);
    label.color = color;
    label.horizontalAlign = HorizontalTextAlignment.CENTER;
    label.verticalAlign = VerticalTextAlignment.CENTER;
    return label;
}

export interface ButtonView {
    readonly node: Node;
    readonly button: Button;
}

export function createButton(
    parent: Node,
    text: string,
    y: number,
    onClick: () => void,
    scope: LifetimeScope,
): ButtonView {
    const node = new Node(`Button:${text}`);
    node.setParent(parent);
    node.setPosition(new Vec3(0, y, 0));
    node.addComponent(UITransform).setContentSize(300, 76);

    const graphics = node.addComponent(Graphics);
    graphics.fillColor = new Color(47, 119, 224, 255);
    graphics.roundRect(-150, -38, 300, 76, 14);
    graphics.fill();

    const button = node.addComponent(Button);
    button.transition = Button.Transition.NONE;
    node.on(Button.EventType.CLICK, onClick);
    scope.defer(() => node.off(Button.EventType.CLICK, onClick));

    createLabel(node, text, 0, 28);
    return { node, button };
}
