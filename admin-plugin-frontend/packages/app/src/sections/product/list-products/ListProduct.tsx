import React, { useState, useEffect } from 'react';

import { Box, Grid } from '@mui/material';

import api from 'src/services/api';

import OfferCard from '../OfferCard';

const ListProduct = () => {
  const [products, setProducts] = useState<any>([]);

    const fetchData = async () => {
      try {
        const response = await api.get('/products/prices');
        setProducts(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des données', error);
      }
    };
    

  useEffect(() => {  
    fetchData();
  }, []);

  return (
    <Box p={3}>
      <Grid container spacing={2} mt={2}>
        {products.map((product: any, index: any) => (
          <Grid  size={{ xs: 12, sm: 6, md: 4, lg: 3 }}key={index}>
            <OfferCard {...product} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ListProduct;