import { StreamService } from "./stream.service";
import { StreamRepository } from "./stream.repository";

export * from "./stream.types";
export const streamRepository = new StreamRepository();
export const streamService = new StreamService(streamRepository);
