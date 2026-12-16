import { Router } from "express";
import assetsController from "./../controllers/assets.controller.js";

const assetsRouter = Router();

assetsRouter.post("/", assetsController.handleCreateAsset.bind(assetsController));
assetsRouter.get("/", assetsController.handleGetAssets.bind(assetsController));
assetsRouter.get("/:id", assetsController.handleGetAssetById.bind(assetsController));
assetsRouter.patch("/:id", assetsController.handleUpdateAsset.bind(assetsController));
assetsRouter.post("/:id/assign", assetsController.handleAssignAsset.bind(assetsController));
assetsRouter.post("/:id/unassign", assetsController.handleUnassignAsset.bind(assetsController));

export default assetsRouter;
