import { db } from "./../db/database.js";
import { assetsTable, employeesTable } from "./../db/schema.js";
import { eq, and, or, ilike, asc, desc } from "drizzle-orm";
import ApiError from "./../utils/Api-error.js";

const ASSET_CATEGORIES = [
    "Laptop",
    "Desktop",
    "Mobile Phone",
    "Monitor",
    "Networking Equipment",
    "Accessories",
    "Other",
];

const ASSET_STATUSES = [
    "Available",
    "Assigned",
    "Under Maintenance",
    "Retired",
];

const ALLOWED_FIELDS = [
    "asset_code",
    "asset_name",
    "asset_category",
    "brand",
    "model",
    "serial_number",
    "purchase_date",
    "purchase_price",
    "warranty_expiry_date",
    "asset_status",
    "notes",
];

const REQUIRED_FIELDS = [
    "asset_code",
    "asset_name",
    "asset_category",
    "brand",
    "model",
    "serial_number",
    "purchase_date",
    "purchase_price",
    "warranty_expiry_date",
];

const pickAssetFields = (payload) => {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        ApiError.badRequest("Asset payload must be an object");
    }

    const fields = {};

    for (const field of ALLOWED_FIELDS) {
        if (payload[field] !== undefined) {
            fields[field] = payload[field];
        }
    }

    return fields;
};

const requireFields = (fields) => {
    for (const field of REQUIRED_FIELDS) {
        if (fields[field] === undefined || fields[field] === null || String(fields[field]).trim() === "") {
            ApiError.badRequest(`${field} is required`);
        }
    }
};

const validateCategory = (category) => {
    if (category !== undefined && !ASSET_CATEGORIES.includes(category)) {
        ApiError.badRequest(`asset_category must be one of: ${ASSET_CATEGORIES.join(", ")}`);
    }
};

const validateStatus = (status) => {
    if (status !== undefined && !ASSET_STATUSES.includes(status)) {
        ApiError.badRequest(`asset_status must be one of: ${ASSET_STATUSES.join(", ")}`);
    }
};

const validatePrice = (price) => {
    if (price === undefined) {
        return;
    }

    const amount = Number(price);

    if (Number.isNaN(amount) || amount <= 0) {
        ApiError.badRequest("purchase_price must be greater than zero");
    }
};

const validateWarranty = (purchaseDate, warrantyDate) => {
    if (!purchaseDate || !warrantyDate) {
        return;
    }

    const purchase = new Date(purchaseDate);
    const warranty = new Date(warrantyDate);

    if (Number.isNaN(purchase.getTime()) || Number.isNaN(warranty.getTime())) {
        ApiError.badRequest("purchase_date and warranty_expiry_date must be valid dates");
    }

    if (warranty < purchase) {
        ApiError.badRequest("warranty_expiry_date cannot be earlier than purchase_date");
    }
};

const findByAssetCode = async (asset_code) => {
    const [asset] = await db
        .select()
        .from(assetsTable)
        .where(eq(assetsTable.asset_code, asset_code));

    return asset;
};

const findAsset = async (id) => {
    const numericId = Number(id);

    if (Number.isInteger(numericId) && String(numericId) === String(id)) {
        const [byPk] = await db
            .select()
            .from(assetsTable)
            .where(eq(assetsTable.id, numericId));

        if (byPk) {
            return byPk;
        }
    }

    return findByAssetCode(id);
};

const findEmployeeForAssignment = async (payload) => {
    const employeeKey = payload?.employee_id ?? payload?.assigned_employee_id;

    if (employeeKey === undefined || employeeKey === null || String(employeeKey).trim() === "") {
        ApiError.badRequest("employee_id is required to assign an asset");
    }

    const numericId = Number(employeeKey);
    let employee;

    if (Number.isInteger(numericId) && String(numericId) === String(employeeKey)) {
        const [byPk] = await db
            .select()
            .from(employeesTable)
            .where(eq(employeesTable.id, numericId));
        employee = byPk;
    }

    if (!employee) {
        const [byCode] = await db
            .select()
            .from(employeesTable)
            .where(eq(employeesTable.employee_id, String(employeeKey)));
        employee = byCode;
    }

    if (!employee) {
        ApiError.notfound(`Employee ${employeeKey} was not found`);
    }

    return employee;
};

const createAsset = async (payload) => {
    const fields = pickAssetFields(payload);
    requireFields(fields);
    validateCategory(fields.asset_category);
    validatePrice(fields.purchase_price);
    validateWarranty(fields.purchase_date, fields.warranty_expiry_date);

    if (fields.asset_status !== undefined && fields.asset_status !== "Available") {
        ApiError.badRequest("Newly created assets must have Available status");
    }

    fields.asset_status = "Available";

    if (await findByAssetCode(fields.asset_code)) {
        ApiError.conflict(`Asset with asset_code ${fields.asset_code} already exists`);
    }

    const [newAsset] = await db.insert(assetsTable).values({
        ...fields,
        assigned_employee_id: null,
        updated_at: new Date(),
    }).returning();

    return newAsset;
};

const getAssets = async (query = {}) => {
    const filters = [];

    if (query.category) {
        filters.push(eq(assetsTable.asset_category, query.category));
    }

    if (query.status) {
        filters.push(eq(assetsTable.asset_status, query.status));
    }

    if (query.assigned_employee_id) {
        const employee = await findEmployeeForAssignment({
            employee_id: query.assigned_employee_id,
        });
        filters.push(eq(assetsTable.assigned_employee_id, employee.id));
    }

    if (query.search) {
        const term = `%${query.search}%`;
        filters.push(
            or(
                ilike(assetsTable.asset_name, term),
                ilike(assetsTable.asset_code, term),
                ilike(assetsTable.serial_number, term)
            )
        );
    }

    let statement = db.select().from(assetsTable);

    if (filters.length > 0) {
        statement = statement.where(and(...filters));
    }

    const sortField = query.sort_by;
    const sortDirection = query.sort_order === "asc" ? asc : desc;

    if (sortField === "purchase_price") {
        statement = statement.orderBy(sortDirection(assetsTable.purchase_price));
    } else if (sortField === "purchase_date") {
        statement = statement.orderBy(sortDirection(assetsTable.purchase_date));
    }

    return statement;
};

const getAssetById = async (id) => {
    const asset = await findAsset(id);

    if (!asset) {
        ApiError.notfound(`Asset ${id} was not found`);
    }

    return asset;
};

const updateAsset = async (id, payload) => {
    const existingAsset = await getAssetById(id);
    const fields = pickAssetFields(payload);

    if (Object.keys(fields).length === 0) {
        ApiError.badRequest("No valid fields provided to update");
    }

    validateCategory(fields.asset_category);
    validateStatus(fields.asset_status);
    validatePrice(fields.purchase_price);
    validateWarranty(
        fields.purchase_date ?? existingAsset.purchase_date,
        fields.warranty_expiry_date ?? existingAsset.warranty_expiry_date
    );

    if (fields.asset_code && fields.asset_code !== existingAsset.asset_code) {
        if (await findByAssetCode(fields.asset_code)) {
            ApiError.conflict(`Asset with asset_code ${fields.asset_code} already exists`);
        }
    }

    if (fields.asset_status === "Assigned" && !existingAsset.assigned_employee_id) {
        ApiError.badRequest("Use the assign endpoint to assign an asset to an employee");
    }

    if (
        fields.asset_status &&
        fields.asset_status !== "Assigned" &&
        existingAsset.assigned_employee_id
    ) {
        fields.assigned_employee_id = null;
    }

    const [updatedAsset] = await db
        .update(assetsTable)
        .set({
            ...fields,
            updated_at: new Date(),
        })
        .where(eq(assetsTable.id, existingAsset.id))
        .returning();

    return updatedAsset;
};

const assignAsset = async (id, payload) => {
    const asset = await getAssetById(id);

    if (asset.asset_status === "Under Maintenance" || asset.asset_status === "Retired") {
        ApiError.badRequest("Assets under maintenance or retired cannot be assigned");
    }

    if (asset.asset_status !== "Available" || asset.assigned_employee_id) {
        ApiError.badRequest("Only an available, unassigned asset can be assigned");
    }

    const employee = await findEmployeeForAssignment(payload);

    if (employee.employment_status !== "Active") {
        ApiError.badRequest("Only active employees can receive new IT asset assignments");
    }

    const [updatedAsset] = await db
        .update(assetsTable)
        .set({
            assigned_employee_id: employee.id,
            asset_status: "Assigned",
            updated_at: new Date(),
        })
        .where(eq(assetsTable.id, asset.id))
        .returning();

    return updatedAsset;
};

const unassignAsset = async (id) => {
    const asset = await getAssetById(id);

    if (!asset.assigned_employee_id) {
        ApiError.badRequest("Asset is not assigned to an employee");
    }

    const [updatedAsset] = await db
        .update(assetsTable)
        .set({
            assigned_employee_id: null,
            asset_status: "Available",
            updated_at: new Date(),
        })
        .where(eq(assetsTable.id, asset.id))
        .returning();

    return updatedAsset;
};

export {
    createAsset,
    getAssets,
    getAssetById,
    updateAsset,
    assignAsset,
    unassignAsset,
};
