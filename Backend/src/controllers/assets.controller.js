import {
    createAsset,
    getAssets,
    getAssetById,
    updateAsset,
    assignAsset,
    unassignAsset,
} from "./../services/assets.services.js";
import APIResponses from "./../utils/Api-response.js";

class AssetsController {
    async handleCreateAsset(req, res, next) {
        try {
            const newAsset = await createAsset(req.body);

            return APIResponses.created(
                res,
                "Asset created successfully",
                newAsset
            );
        } catch (error) {
            return next(error);
        }
    }

    async handleGetAssets(req, res, next) {
        try {
            const assets = await getAssets(req.query);

            return APIResponses.ok(
                res,
                "Assets retrieved successfully",
                assets
            );
        } catch (error) {
            return next(error);
        }
    }

    async handleGetAssetById(req, res, next) {
        try {
            const asset = await getAssetById(req.params.id);

            return APIResponses.ok(
                res,
                "Asset retrieved successfully",
                asset
            );
        } catch (error) {
            return next(error);
        }
    }

    async handleUpdateAsset(req, res, next) {
        try {
            const updatedAsset = await updateAsset(req.params.id, req.body);

            return APIResponses.ok(
                res,
                "Asset updated successfully",
                updatedAsset
            );
        } catch (error) {
            return next(error);
        }
    }

    async handleAssignAsset(req, res, next) {
        try {
            const assignedAsset = await assignAsset(req.params.id, req.body);

            return APIResponses.ok(
                res,
                "Asset assigned successfully",
                assignedAsset
            );
        } catch (error) {
            return next(error);
        }
    }

    async handleUnassignAsset(req, res, next) {
        try {
            const unassignedAsset = await unassignAsset(req.params.id);

            return APIResponses.ok(
                res,
                "Asset unassigned successfully",
                unassignedAsset
            );
        } catch (error) {
            return next(error);
        }
    }
}

export default new AssetsController();
