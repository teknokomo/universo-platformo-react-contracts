const createNoopDecorator = () => () => undefined;
export const AtServer = () => createNoopDecorator();
export const AtClient = () => createNoopDecorator();
export const AtServerAndClient = () => createNoopDecorator();
export const OnEvent = (_eventName) => createNoopDecorator();
