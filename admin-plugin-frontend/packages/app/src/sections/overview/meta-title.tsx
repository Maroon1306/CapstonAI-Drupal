import { useState, useEffect } from 'react';

import Grid from '@mui/material/Grid';
import { Card, Paper,  Table, TableRow, Checkbox, TableHead, TableCell, TableBody, Typography, TableContainer, TablePagination } from '@mui/material';

import api from 'src/services/api';
import { DashboardContent } from 'src/layouts/dashboard';

import { CustomerTableToolbar } from '../customer/customer-table-toolbar';

// ----------------------------------------------------------------------

export type MetaTitleProps = {
  id: string;
  idPage: number;
  oldTitle: string | null;
  newTitle: string | null;
  idCustomer: string;
  urlPage: string | null;
  createdAt: string;
  updatedAt: string;
  customer: {
    id: string;
    status: string;
    website: string;
    siteDescription: string | null;
    isFreemium: boolean;
    createdAt: string;
    updatedAt: string;
  };
};

export function MetaTitlesView() {
  const [metaTitles, setMetaTitles] = useState<any>([]);

  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(5);
  const [search, setSearch] = useState<string>('');

  const handleChangePage = (event: any, newPage: number) => setPage(newPage);
  const handleChangeRowsPerPage = (event: any) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get(`/scraper/titles?search=${search}`);
        setMetaTitles(response.data.data);
        
      } catch (error) {
        console.error('Erreur lors de la récupération des données', error);
      }
    };
  
    fetchData();
    
  }, [search]);


  return (
    <DashboardContent maxWidth="xl">
      <Grid container spacing={3} sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>
          Meta titles boosted
        </Typography>
      </Grid>
      <Card>
        <CustomerTableToolbar
          numSelected={10}
          filterName={search}
          onFilterName={(event: React.ChangeEvent<HTMLInputElement>) => {
            setSearch(event.target.value);
            setPage(0);
            // table.onResetPage();
          }}
        />
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox />
                </TableCell>
                <TableCell sx={{ minWidth: 300 }}>Website</TableCell>
                <TableCell>PageId</TableCell>
                <TableCell sx={{ minWidth: 300 }}>Old title</TableCell>
                <TableCell sx={{ minWidth: 300 }}>New title</TableCell>
                <TableCell sx={{ minWidth: 300 }}>Url</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {metaTitles.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row: MetaTitleProps) => (
                <TableRow key={row.id}>
                  <TableCell padding="checkbox">
                    <Checkbox />
                  </TableCell>
                  <TableCell>{row.customer?.website ?? '-'}</TableCell>
                  <TableCell>{row.idPage}</TableCell>
                  <TableCell>{row.oldTitle}</TableCell>
                  <TableCell>{row.newTitle}</TableCell>
                  <TableCell>{row.urlPage ?? '-'}</TableCell>
                </TableRow>
              ))}
              {metaTitles.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} style={{textAlign: 'center'}}>No data</TableCell> 
                </TableRow>
              )}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={metaTitles.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50, 75, 100]}
          />
        </TableContainer>
      </Card>
    </DashboardContent>
  );
}
