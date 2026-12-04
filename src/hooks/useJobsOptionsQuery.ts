import {useQuery} from '@tanstack/react-query';
import {
  CompanyOption,
  CompanyOptionApiResponse,
  CurrencyOption,
  PaidStatusOption,
  SalaryTypeOption,
} from '../types/jobs';
import {
  fetchCompanyOptions,
  fetchCurrencyOptions,
  fetchJobsSalaryTypesOptions,
  fetchPaidStatusOptions,
} from '../services/options/jobOptionService';

// --- Query Keys ---
export const paidStatusOptionsQueryKey = ['jobOptions', 'paidStatus'];
export const companyOptionsQueryKey = ['jobOptions', 'company'];
export const currencyOptionsQueryKey = ['jobOptions', 'currency'];

// --- Hooks ---

// Hook untuk Status Paid/Free
export const usePaidStatusOptions = () => {
  return useQuery<PaidStatusOption[], Error>({
    queryKey: paidStatusOptionsQueryKey,
    queryFn: fetchPaidStatusOptions,
    staleTime: Infinity,
  });
};

// Hook untuk Company
export const useCompanyOptions = () => {
  return useQuery<CompanyOptionApiResponse[], Error, CompanyOption[]>({
    queryKey: companyOptionsQueryKey,
    queryFn: fetchCompanyOptions,
    staleTime: 1000 * 60 * 30,
    select: data => {
      return data.map(item => ({
        value: item.id,
        label: item.company_name,
      }));
    },
  });
};

export const useSalaryTypeOptions = () => {
  return useQuery<SalaryTypeOption[], Error>({
    queryKey: ['jobOptions', 'salaryTypes'],
    queryFn: fetchJobsSalaryTypesOptions,
    staleTime: Infinity,
  });
};

// Hook untuk Currency
export const useCurrencyOptions = () => {
  return useQuery<CurrencyOption[], Error>({
    queryKey: currencyOptionsQueryKey,
    queryFn: fetchCurrencyOptions,
    staleTime: Infinity,
  });
};

export const useAllJobOptions = () => {
  const paidStatusQuery = usePaidStatusOptions();
  const currencyQuery = useCurrencyOptions();
  const salaryTypeQuery = useSalaryTypeOptions();

  return {
    paidStatus: paidStatusQuery.data,
    currencies: currencyQuery.data,
    salaryTypes: salaryTypeQuery.data,
    isLoading:
      paidStatusQuery.isLoading ||
      currencyQuery.isLoading ||
      salaryTypeQuery.isLoading,
    isError:
      paidStatusQuery.isError ||
      currencyQuery.isError ||
      salaryTypeQuery.isError,
    error:
      paidStatusQuery.error || currencyQuery.error || salaryTypeQuery.error,
  };
};
