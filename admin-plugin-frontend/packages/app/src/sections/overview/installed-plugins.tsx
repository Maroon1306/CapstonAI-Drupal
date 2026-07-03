import { useState, useEffect } from 'react';

import Grid from '@mui/material/Grid';
import { Card, Paper,  Table, Typography, TableContainer, TablePagination } from '@mui/material';

import { getComparator } from 'src/utils/list';

import api from 'src/services/api';

import CustomerTableRow from '../customer/customer-table-row';
import CustomerTableHead from '../customer/customer-table-head';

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

const InstalledPluginsView = () => {
  const [installedCustomers, setInstalledCustomers] = useState<any>([]);

  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(5);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState<string>('createdAt');

  const handleSort = (property: string) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleChangePage = (event: any, newPage: number) => setPage(newPage);
  const handleChangeRowsPerPage = (event: any) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const sortedCustomers = [...installedCustomers].sort(getComparator(order, orderBy));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get('/customer/all');
        setInstalledCustomers(response.data);
        
      } catch (error) {
        console.error('Erreur lors de la récupération des données', error);
      }
    };
  
    fetchData();
    
  }, []);


  return (
    <>
      <Grid container spacing={3} sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>
          Installed plugins detail
        </Typography>
      </Grid>
      <Card>
        <TableContainer component={Paper}>
          <Table>
            <CustomerTableHead
              showStatus
              order={order}
              orderBy={orderBy}
              onRequestSort={handleSort}
             />
            <CustomerTableRow customers={sortedCustomers} page={page} rowsPerPage={rowsPerPage} showStatus />
          </Table>
          <TablePagination
            component="div"
            count={installedCustomers.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50, 75, 100]}
          />
        </TableContainer>
      </Card>
    </>
  );
}

export default InstalledPluginsView;
