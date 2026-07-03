import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import {TableSortLabel } from '@mui/material';
import TableHead from '@mui/material/TableHead';
import TableCell from '@mui/material/TableCell';

// ----------------------------------------------------------------------
export type CustomerTableHeadProps = {
  showStatus?: boolean;
  orderBy?: string;
  order?: 'asc' | 'desc';
  onRequestSort: (property: string) => void;
};

const CustomerTableHead = ({ showStatus, orderBy, order, onRequestSort }: CustomerTableHeadProps) => {
  const createSortHandler = (property: string) => () => {
    onRequestSort(property);
  };

  return (
    <TableHead>
      <TableRow>
        <TableCell padding="checkbox">
          <Checkbox />
        </TableCell>
        <TableCell sortDirection={orderBy === "id" ? order : false}>
          <TableSortLabel
            active={orderBy === "id"}
            direction={orderBy === "id" ? order : "asc"}
            onClick={createSortHandler("id")}
          >
            PluginID
          </TableSortLabel>
        </TableCell>
        <TableCell sortDirection={orderBy === "website" ? order : false}>
          <TableSortLabel  
            active={orderBy === "website"}
            direction={orderBy === "website" ? order : "asc"}
            onClick={createSortHandler("website")}
          >
            Website
          </TableSortLabel>
        </TableCell>
        <TableCell sortDirection={orderBy === "siteDescription" ? order : false}>
          <TableSortLabel active={orderBy === "siteDescription"}
            direction={orderBy === "siteDescription" ? order : "asc"}
            onClick={createSortHandler("siteDescription")}
          >
            Description
          </TableSortLabel>
        </TableCell>
        <TableCell sortDirection={orderBy === "isFreemium" ? order : false}>
          <TableSortLabel active={orderBy === "isFreemium"}
            direction={orderBy === "isFreemium" ? order : "asc"}
            onClick={createSortHandler("isFreemium")}
          >
            Type version
          </TableSortLabel>
        </TableCell>
        {showStatus && <TableCell sortDirection={orderBy === "status" ? order : false}>
          <TableSortLabel
            active={orderBy === "status"}
            direction={orderBy === "status" ? order : "asc"}
            onClick={createSortHandler("status")}
          >
            Status
          </TableSortLabel>
        </TableCell>}
        <TableCell sortDirection={orderBy === "createdAt" ? order : false}>
          <TableSortLabel
            active={orderBy === "createdAt"}
            direction={orderBy === "createdAt" ? order : "asc"}
            onClick={createSortHandler("createdAt")}
          >
            Date d&apos;installation
          </TableSortLabel>
        </TableCell>
      </TableRow>
    </TableHead>
  );
}

export default CustomerTableHead;
