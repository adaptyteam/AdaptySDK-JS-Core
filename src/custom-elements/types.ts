import type { Def, Event, Req } from '@/types/schema';

// Custom elements wire v1 (experimental), generated from cross_platform.yaml.
export type SlotSetV1 = Def['SlotSetV1'];
export type SlotRecordV1 = Def['SlotRecordV1'];
export type SlotContextV1 = Def['SlotContextV1'];
export type SlotOfferV1 = Def['SlotOfferV1'];
export type SlotAssetV1 = Def['SlotAssetV1'];
export type SlotVisibilityV1 = Def['SlotVisibilityV1'];
export type SlotSendResult = Def['SlotSendResult'];
export type SlotFailure = Def['SlotFailure'];
export type SlotJSON = Def['SlotJSON'];
export type CustomElementsChangedEvent =
  Event['FlowViewEvent.CustomElementsChanged'];
export type SubscribeCustomElementsRequest =
  Req['AdaptyUISubscribeCustomElements.Request'];
export type SubscribeCustomElementsResponse =
  Req['AdaptyUISubscribeCustomElements.Response'];
export type UnsubscribeCustomElementsRequest =
  Req['AdaptyUIUnsubscribeCustomElements.Request'];
export type SendCustomElementMessageRequest =
  Req['AdaptyUISendCustomElementMessage.Request'];
export type SendCustomElementMessageResponse =
  Req['AdaptyUISendCustomElementMessage.Response'];
export type SurrenderCustomElementRequest =
  Req['AdaptyUISurrenderCustomElement.Request'];
export type SurrenderCustomElementResponse =
  Req['AdaptyUISurrenderCustomElement.Response'];
