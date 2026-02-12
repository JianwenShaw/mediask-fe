import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    doctorApi,
    type CreateDoctorParams,
    type DoctorListParams,
    type DoctorStatusCode,
    type UpdateDoctorParams,
} from '../services/doctor';

export const doctorKeys = {
    all: ['doctors'] as const,
    lists: () => [...doctorKeys.all, 'list'] as const,
    list: (params: DoctorListParams) => [...doctorKeys.lists(), params] as const,
    details: () => [...doctorKeys.all, 'detail'] as const,
    detail: (doctorId: number) => [...doctorKeys.details(), doctorId] as const,
};

export const useDoctors = (params: DoctorListParams = {}) => {
    return useQuery({
        queryKey: doctorKeys.list(params),
        queryFn: () => doctorApi.list(params),
    });
};

export const useDoctorDetail = (doctorId: number) => {
    return useQuery({
        queryKey: doctorKeys.detail(doctorId),
        queryFn: () => doctorApi.getDetail(doctorId),
        enabled: !!doctorId,
    });
};

export const useCreateDoctor = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params: CreateDoctorParams) => doctorApi.create(params),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: doctorKeys.lists() });
        },
    });
};

export const useUpdateDoctor = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ doctorId, params }: { doctorId: number; params: UpdateDoctorParams }) =>
            doctorApi.update(doctorId, params),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: doctorKeys.detail(variables.doctorId) });
            queryClient.invalidateQueries({ queryKey: doctorKeys.lists() });
        },
    });
};

export const useUpdateDoctorStatus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ doctorId, status }: { doctorId: number; status: DoctorStatusCode }) =>
            doctorApi.updateStatus(doctorId, status),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: doctorKeys.detail(variables.doctorId) });
            queryClient.invalidateQueries({ queryKey: doctorKeys.lists() });
        },
    });
};
