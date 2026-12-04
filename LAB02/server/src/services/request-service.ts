import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateRequestInput {
  title: string;
  room: string;
  description?: string;
}

export interface UpdateRequestInput {
  title?: string;
  room?: string;
  description?: string;
  status?: 'open' | 'in_progress' | 'resolved';
}

export type RequestStatus = 'open' | 'in_progress' | 'resolved';

export async function listRequests(status?: RequestStatus) {
  return prisma.request.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: 'desc' },
  });
}

export async function getRequestById(id: number) {
  return prisma.request.findUnique({ where: { id } });
}

export async function createRequest(data: CreateRequestInput) {
  return prisma.request.create({
    data: {
      title: data.title,
      room: data.room,
      description: data.description ?? '',
      status: 'open',
    },
  });
}

export async function updateRequest(id: number, data: UpdateRequestInput) {
  const existing = await prisma.request.findUnique({ where: { id } });
  if (!existing) return null;

  return prisma.request.update({
    where: { id },
    data,
  });
}

export async function deleteRequest(id: number) {
  const existing = await prisma.request.findUnique({ where: { id } });
  if (!existing) return null;

  return prisma.request.delete({ where: { id } });
}
