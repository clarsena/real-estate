"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeFavoriteProperty = exports.addFavoriteProperty = exports.getCurrentResidences = exports.updateTenant = exports.createTenant = exports.getTenant = void 0;
const client_1 = require("@prisma/client");
const wkt_1 = require("@terraformer/wkt");
const prisma = new client_1.PrismaClient();
const getTenant = async (req, res) => {
    try {
        const { cognitoId } = req.params;
        if (typeof cognitoId !== 'string') {
            res.status(400).json({ error: 'Invalid ID parameter' });
        }
        else {
            const tenant = await prisma.tenant.findUnique({
                where: { cognitoId },
                include: {
                    favorites: true,
                },
            });
            if (tenant) {
                res.json(tenant);
            }
            else {
                res.status(404).json({ message: 'Tenant not found.' });
            }
        }
    }
    catch (error) {
        res.status(500).json({
            message: `Error retireving tenant: ${error.message}`,
        });
    }
};
exports.getTenant = getTenant;
const createTenant = async (req, res) => {
    try {
        console.log('createTenant body - ', req.body);
        const { cognitoId, name, email, phoneNumber } = req.body;
        const tenant = await prisma.tenant.create({
            data: {
                cognitoId,
                name,
                email,
                phoneNumber,
            },
        });
        res.status(201).json(tenant);
    }
    catch (error) {
        res.status(500).json({
            message: `Error creating tenant: ${error.message}`,
        });
    }
};
exports.createTenant = createTenant;
const updateTenant = async (req, res) => {
    try {
        const cognitoId = req.params.cognitoId;
        const { name, email, phoneNumber } = req.body;
        const updateTenant = await prisma.tenant.update({
            where: { cognitoId },
            data: {
                name,
                email,
                phoneNumber,
            },
        });
        res.json(updateTenant);
    }
    catch (error) {
        res.status(500).json({
            message: `Error updating tenant: ${error.message}`,
        });
    }
};
exports.updateTenant = updateTenant;
const getCurrentResidences = async (req, res) => {
    try {
        const { cognitoId } = req.params;
        if (typeof cognitoId !== 'string') {
            res.status(400).json({ error: 'Invalid ID parameter' });
        }
        else {
            const properties = await prisma.property.findMany({
                where: { tenants: { some: { cognitoId } } },
                include: {
                    location: true,
                },
            });
            const residencesWithFormattedLocation = await Promise.all(properties.map(async (property) => {
                const coordinates = await prisma.$queryRaw `SELECT ST_asText(coordinates) as coordinates from "Location" WHERE id = ${property.location.id}`;
                const geoJSON = (0, wkt_1.wktToGeoJSON)(coordinates[0]?.coordinates || '');
                const longitude = geoJSON.coordinates[0];
                const latitude = geoJSON.coordinates[1];
                return {
                    ...property,
                    location: {
                        ...property.location,
                        coordinates: {
                            longitude,
                            latitude,
                        },
                    },
                };
            }));
            res.json(residencesWithFormattedLocation);
        }
    }
    catch (error) {
        res.status(500).json({
            message: `Error retireving manager properties: ${error.message}`,
        });
    }
};
exports.getCurrentResidences = getCurrentResidences;
const addFavoriteProperty = async (req, res) => {
    try {
        const { cognitoId, propertyId } = req.params;
        if (typeof cognitoId !== 'string') {
            res.status(400).json({ error: 'Invalid ID parameter' });
        }
        else {
            const tenant = await prisma.tenant.findUnique({
                where: { cognitoId },
                include: { favorites: true },
            });
            const propertyIdNumber = Number(propertyId);
            const existingFavorites = tenant?.favorites || [];
            if (!existingFavorites.some((fav) => fav.id === propertyIdNumber)) {
                const updatedTenant = await prisma.tenant.update({
                    where: { cognitoId },
                    data: {
                        favorites: {
                            connect: { id: propertyIdNumber },
                        },
                    },
                    include: { favorites: true },
                });
                res.json(updatedTenant);
            }
            else {
                res.status(409).json({
                    message: 'Property already added as favorite.',
                });
            }
        }
    }
    catch (error) {
        res.status(500).json({
            message: `Error adding favorite property: ${error.message}`,
        });
    }
};
exports.addFavoriteProperty = addFavoriteProperty;
const removeFavoriteProperty = async (req, res) => {
    try {
        const { cognitoId, propertyId } = req.params;
        if (typeof cognitoId !== 'string') {
            res.status(400).json({ error: 'Invalid ID parameter' });
        }
        else {
            const propertyIdNumber = Number(propertyId);
            const updatedTenant = await prisma.tenant.update({
                where: { cognitoId },
                data: {
                    favorites: {
                        disconnect: { id: propertyIdNumber },
                    },
                },
                include: { favorites: true },
            });
            res.json(updatedTenant);
        }
    }
    catch (error) {
        res.status(500).json({
            message: `Error removing favorite property: ${error.message}`,
        });
    }
};
exports.removeFavoriteProperty = removeFavoriteProperty;
//# sourceMappingURL=tenantControllers.js.map