import {useQuery} from '@tanstack/react-query';
import {HomeData, HomeDataResponse, homeService} from '../services/homeService';
import {queryKeys} from '../services/queryKeys';

export const useHomeQuery = () => {
  return useQuery<HomeDataResponse, Error, HomeData>({
    queryKey: queryKeys.home.all,
    queryFn: homeService.getHomeData,
    select: data => data.data,
  });
};
