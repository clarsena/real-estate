"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLeasePayments = exports.getPropertyLeases = exports.getLeases = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const getLeases = async (req, res) => {
    try {
        const leases = await prisma.lease.findMany({
            include: {
                tenant: true,
                property: true,
            },
        });
        res.json(leases);
    }
    catch (error) {
        res.status(500).json({
            message: `Error retireving leases: ${error.message}`,
        });
    }
};
exports.getLeases = getLeases;
const getPropertyLeases = async (req, res) => {
    try {
        const { id } = req.params;
        const leases = await prisma.lease.findMany({
            where: { propertyId: Number(id) },
            include: {
                tenant: true,
            },
        });
        res.json(leases);
    }
    catch (error) {
        res.status(500).json({
            message: `Error retireving leases: ${error.message}`,
        });
    }
};
exports.getPropertyLeases = getPropertyLeases;
const getLeasePayments = async (req, res) => {
    try {
        const { id } = req.params;
        const payments = await prisma.payment.findMany({
            where: { leaseId: Number(id) },
        });
        res.json(payments);
    }
    catch (error) {
        res.status(500).json({
            message: `Error retireving lease payments: ${error.message}`,
        });
    }
};
exports.getLeasePayments = getLeasePayments;
//# sourceMappingURL=leaseControllers.js.map