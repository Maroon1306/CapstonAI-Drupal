import type { FC } from "react";

import React from "react";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import {
  Box,
  Card,
  List,
  Button,
  ListItem,
  Typography,
  CardContent,
  ListItemIcon,
  ListItemText,
} from "@mui/material";

interface ISubscriptionCard {
  title: string;
  description: string;
  price: string;
  priceDetail: string;
  trialNote: string;
  features: string[];
  backgroundColor?: string;
  borderColor?: string;
  onChoose: () => void;
  buttonLabel?: string;
}

const SubscriptionCard: FC<ISubscriptionCard> = ({
  title,
  description,
  price,
  priceDetail,
  trialNote,
  features,
  backgroundColor = "#FFE082",
  borderColor = "#FFCA28",
  onChoose,
  buttonLabel = "Choisir ce forfait",
}) => (
    <Card
      sx={{
        backgroundColor,
        border: `2px solid ${borderColor}`,
        borderRadius: "16px",
        padding: 2,
        maxWidth: 360,
      }}
    >
      <CardContent>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          {title}
        </Typography>
        <Typography variant="body2" gutterBottom>
          {description}
        </Typography>

        <Typography variant="h4" fontWeight="medium" mt={2}>
          {price}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {priceDetail}
        </Typography>

        <Box mt={2} mb={2}>
          <Button
            onClick={onChoose}
            variant="contained"
            fullWidth
            sx={{
              backgroundColor: "#fff",
              color: "#000",
              fontWeight: "bold",
              borderRadius: "24px",
              border: "2px solid black",
              "&:hover": {
                backgroundColor: "#f5f5f5",
              },
            }}
          >
            {buttonLabel}
          </Button>
        </Box>

        <Typography variant="caption" display="block" gutterBottom>
          {trialNote}
        </Typography>

        <Typography variant="subtitle2" mt={2} fontWeight="bold">
          Principales caractéristiques :
        </Typography>

        <List dense>
          {features.map((feature:any, index: any) => (
            <ListItem key={index}>
              <ListItemIcon sx={{ minWidth: 30 }}>
                <CheckCircleIcon color="success" />
              </ListItemIcon>
              <ListItemText primary={feature} />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

export default SubscriptionCard;
