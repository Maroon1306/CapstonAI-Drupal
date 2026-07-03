import dayjs from "dayjs";

import { TableBody } from '@mui/material';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';

import { Label } from 'src/components/label';

// ----------------------------------------------------------------------

export type CustomerProps = {
  id: string;
  status: string;
  website: string;
  siteDescription: string | null;
  isFreemium: boolean;
  createdAt: string;
  updatedAt: string;
};

type CustomerTableRowProps = {
  customers: CustomerProps[];
  page: number;
  rowsPerPage: number;
  showStatus?: boolean;
};

const CustomerTableRow = ({ customers, page, rowsPerPage, showStatus = false }: CustomerTableRowProps) => 
   (
    <TableBody>
      {customers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row: CustomerProps) => (
        <TableRow key={row.id}>
          <TableCell padding="checkbox">
            <Checkbox />
          </TableCell>
          <TableCell>{row.id}</TableCell>
          <TableCell>{row.website}</TableCell>
          <TableCell>{row.siteDescription}</TableCell>
          <TableCell>
            <Label color={row.isFreemium ? 'error' : 'success'}>{row.isFreemium ? 'Freemium' : 'Débridé'}</Label>
          </TableCell>
          {showStatus && <TableCell>
            <Label color={row.status === 'active' ? 'success' : 'error'}>{row.status}</Label>
          </TableCell>}
          <TableCell>
            {dayjs(row.createdAt).format('DD/MM/YYYY - HH:mm')}
          </TableCell>
        </TableRow>
      ))}
      {customers.length === 0 && (
        <TableRow>
          <TableCell colSpan={6} style={{textAlign: 'center'}}>No data</TableCell> 
        </TableRow>
      )}
    </TableBody>
  );

export default CustomerTableRow;
