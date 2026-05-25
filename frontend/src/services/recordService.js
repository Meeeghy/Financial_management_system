import apiClient from './api';

/**
 * recordService.js — Transaction and Receipt API calls
 */

export const getRecords = (projectId, params) => 
    apiClient.get(`/projects/${projectId}/records`, { params });

export const createRecord = (projectId, data) => 
    apiClient.post(`/projects/${projectId}/records`, data);

export const updateRecord = (projectId, recordId, data) => 
    apiClient.patch(`/projects/${projectId}/records/${recordId}`, data);

export const deleteRecord = (projectId, recordId) => 
    apiClient.delete(`/projects/${projectId}/records/${recordId}`);

export const uploadReceipt = (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/upload/receipt', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};
