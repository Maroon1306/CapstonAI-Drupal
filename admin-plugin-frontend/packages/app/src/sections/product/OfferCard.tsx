import type { FC } from 'react';

import React from 'react';

import { Box, Card, Button, Typography, CardContent } from '@mui/material';

import { getCurrencySymbol } from 'src/utils/stripe';

interface IOfferCard {
  interval?: string;
  currency?: string;
  token?: number;
  type?: string;
  unitAmount?: number;
  product?: {
    name: string;
    description: string;
  };
  borderColor?: string;
  backgroundColor?: string;
}

const OfferCard : FC<IOfferCard> = (
  {
    interval = '', 
    currency = '', 
    token= 0, 
    type= "recurring", 
    unitAmount= 0, 
    product = {
      name : '',
      description : '',
    }, 
    borderColor = "#001D80", 
    backgroundColor = "#FDE8A6"
  }) => (
      <Card
        sx={{ 
          maxWidth: 360, 
          mx: "auto", 
          border: "2px solid",
          borderColor,
          borderRadius: 2,
          overflow: "hidden", 
          backgroundColor
        }} 
      >
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            {product.name}
          </Typography>
          <Typography variant="body2" gutterBottom>{type === "recurring" ? "Reccurent" : "One Time Credit"}</Typography>
        
          <Typography variant="h4" fontWeight="medium" mt={2} align="center">
            {unitAmount}{getCurrencySymbol(currency)} {interval === "month" ? "/ mo" : interval === "annually" ? " / an" : ""}
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center">
            {token} tokens 
          </Typography>
  
          <Box mt={2} mb={2}>
            <Button
              variant="contained"
              fullWidth
              sx={{
                backgroundColor: "#fff",
                color: "#000",
                fontWeight: "bold",
                borderRadius: "24px",
                border: "2px solid black",
                "&:hover": { backgroundColor: "#f5f5f5" }
              }}
            >
              BUY NOW
            </Button>
          </Box>
        </CardContent>
      </Card>
    );

export default OfferCard;