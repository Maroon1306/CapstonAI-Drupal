
import { useState, useEffect } from 'react';

import Grid from '@mui/material/Grid';
import { Box, Card, Paper, Table,  Stack, Dialog, Button, TableRow, Checkbox, TableHead, TableCell, TableBody, TextField, Typography, IconButton, DialogTitle, DialogContent, DialogActions, LinearProgress, TableContainer, TablePagination } from '@mui/material';

import api from 'src/services/api';
import { DashboardContent } from 'src/layouts/dashboard';

import { CustomerTableToolbar } from '../customer/customer-table-toolbar';

// ----------------------------------------------------------------------

export type TokensProps = {
  id: string;
  key: string;
  status: string;
  email: string;
  customer: {
    website: string;
    tokens: number;
  } | null;
  price: {
    token: number;
  };
};

const getUsageData = (row: TokensProps) => {
  if (!row.customer || !row.price.token) {
    return null;
  }

  const usage =
    ((row.price.token - row.customer.tokens) / row.price.token) * 100;

  let color: 'success' | 'warning' | 'error' = 'success';

  if (usage >= 80) color = 'error';
  else if (usage >= 50) color = 'warning';

  return {
    value: Number(usage.toFixed(2)),
    color,
  };
};

interface UsageLog {
  timestamp: string;
  action: string;
  tokens: number;
  contextId?: string;
}

export function TokensView() {
  const [processing, setProcessing] = useState<boolean>(false);
  const [licenses, setLicenses] = useState<TokensProps[]>([]);

  const [openAddModal, setOpenAddModal] = useState<boolean>(false);
  const [openLogsModal, setOpenLogsModal] = useState<boolean>(false);
  const [selectedLicense, setSelectedLicense] = useState<TokensProps | null>(null);
  const [tokensToAdd, setTokensToAdd] = useState<number>(0);
  const [logs, setLogs] = useState<UsageLog[]>([]);

  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(5);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'free' | 'activated' | 'expired'>('all');


  const handleChangePage = (event: any, newPage: number) => setPage(newPage);
  const handleChangeRowsPerPage = (event: any) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };
  
  const handleOpenAddModal = (row: TokensProps) => {
    setSelectedLicense(row);
    setTokensToAdd(0);
    setOpenAddModal(true);
  };

  const handleOpenLogsModal = async (row: TokensProps) => {
    setSelectedLicense(row);
    setOpenLogsModal(true);

    try {
      const response = await api.get(`/token-history/list/${row.id}`);
      setLogs(response.data.data);
    } catch (error) {
      console.error('Erreur logs', error);
    }
  };

  const handleResetLicense = async (id: string) => {
    try {
      const response = await api.put(`/license/reset/${id}`);
      console.log('reset', response);
      setProcessing(!processing);
    } catch (error) {
      console.error('Erreur lors de la réinitialisation de la licence', error);
    }
  };
  
  const handleConfirmAddTokens = async () => {
    if (!selectedLicense || tokensToAdd <= 0) return;

    try {
      await api.post(`/license/add-token/${selectedLicense.id}`, {
        tokens: tokensToAdd,
      });

      setOpenAddModal(false);
      setProcessing(!processing);
    } catch (error) {
      console.error('Erreur ajout tokens', error);
    }
  };  


  const handleLicenseToggleStatus = async (id: string) => {
    try {
      const response = await api.put(`/license/toggle-status/${id}`);
      setProcessing(!processing);
      console.log(response);
    } catch (error) {
      console.error('Erreur lors de l\'activation de la licence', error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get(`/license/list?search=${search}&status=${statusFilter}`);
        setLicenses(response.data.data); 
        
      } catch (error) {
        console.error('Erreur lors de la récupération des données', error);
      }
    };
  
    fetchData();
    
  }, [search, processing, statusFilter]);


  return (
    <DashboardContent maxWidth="xl">
      <Grid container spacing={3} sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>
          Tokens
        </Typography>
      </Grid>
      <Card>
        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <CustomerTableToolbar
            numSelected={10}
            filterName={search}
            onFilterName={(event: React.ChangeEvent<HTMLInputElement>) => {
              setSearch(event.target.value);
              setPage(0);
            }}
          />

          <Box sx={{ minWidth: 180 }}>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as any);
                setPage(0);
              }}
              style={{
                height: 40,
                padding: '0 12px',
                borderRadius: 6,
                border: '1px solid #ccc',
              }}
            >
              <option value="all">All status</option>
              <option value="activated">Active</option>
              <option value="free">Inactive</option>
              <option value="expired">Expired</option>
            </select>
          </Box>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox />
                </TableCell>
                <TableCell sx={{ minWidth: 300 }}>KEY</TableCell>
                <TableCell sx={{ minWidth: 300 }}>User</TableCell>
                <TableCell >Allocated</TableCell>
                <TableCell>Consumed</TableCell>
                <TableCell>Remaining</TableCell>
                <TableCell sx={{ minWidth: 300 }}>% Usage</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {licenses.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row: TokensProps) => (
                <TableRow key={row.id}>
                  <TableCell padding="checkbox">
                    <Checkbox />
                  </TableCell>
                  <TableCell>{row.key}</TableCell>
                  <TableCell>{row.email}</TableCell>
                  <TableCell>{row.price.token}</TableCell>
                  <TableCell>{row?.customer?.tokens ? (row.price.token - row.customer.tokens > 0 ? row.price.token - row.customer.tokens : 0) : "-"}</TableCell>
                  <TableCell>{row?.customer?.tokens ? row.customer.tokens : "-"}</TableCell>
                  <TableCell sx={{ minWidth: 200 }}>
                    {(() => {
                      const usageData = getUsageData(row);

                      if (!usageData) return '-';

                      return (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ width: '100%' }}>
                            <LinearProgress
                              variant="determinate"
                              value={usageData.value > 0 ? usageData.value > 100 ? 100 : usageData.value : 0}
                              color={usageData.color}
                            />
                          </Box>
                          <Typography variant="body2" sx={{ minWidth: 60 }}>
                            {usageData.value > 0 ? usageData.value > 100 ? 100 : usageData.value : 0}%
                          </Typography>
                        </Box>
                      );
                    })()}
                  </TableCell>
                  <TableCell>{row.status === "free" ? "Inactive" : "Active"}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={3} alignItems="center">
                      {/* RESET */}
                      <Stack
                        direction="column"
                        alignItems="center"
                        spacing={0.5}
                        sx={{ cursor: 'pointer' }}
                        onClick={() => handleResetLicense(row.id)}
                      >
                        <IconButton size="small">
                          <img
                            src="/assets/icons/token/reset.svg"
                            alt="Reset"
                            width={18}
                            height={18}
                          />
                        </IconButton>
                        <Typography variant="caption">Reset</Typography>
                      </Stack>

                      {/* ADD */}
                      <Stack
                        direction="column"
                        alignItems="center"
                        spacing={0.5}
                        sx={{ cursor: 'pointer' }}
                        onClick={() => handleOpenAddModal(row)}
                      >
                        <IconButton size="small">
                          <img
                            src="/assets/icons/token/add.svg"
                            alt="Add"
                            width={18}
                            height={18}
                          />
                        </IconButton>
                        <Typography variant="caption">Add</Typography>
                      </Stack>

                      {/* LOGS */}
                      <Stack
                        direction="column"
                        alignItems="center"
                        spacing={0.5}
                        sx={{ cursor: 'pointer' }}
                        onClick={() => handleOpenLogsModal(row)}
                      >
                        <IconButton size="small">
                          <img
                            src="/assets/icons/token/list.svg"
                            alt="Logs"
                            width={18}
                            height={18}
                          />
                        </IconButton>
                        <Typography variant="caption">Logs</Typography>
                      </Stack>

                      {/* ACTIVATE */}
                      <Stack
                        direction="column"
                        alignItems="center"
                        spacing={0.5}
                        sx={{ cursor: 'pointer' }}
                        onClick={() => handleLicenseToggleStatus(row.id)}
                      >
                        <IconButton size="small">
                          <img
                            src={`/assets/icons/token/${row.status==="free" ? "check" : "close"}.svg`}
                            alt="Activate"
                            width={18}
                            height={18}
                          />
                        </IconButton>
                        <Typography variant="caption">{row.status==="free" ? "Activate" : "Deactivate"}</Typography>
                      </Stack>

                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {licenses.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} style={{textAlign: 'center'}}>No data</TableCell> 
                </TableRow>
              )}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={licenses.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50, 75, 100]}
          />
        </TableContainer>
      </Card>
      <Dialog open={openAddModal} onClose={() => setOpenAddModal(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add tokens</DialogTitle>

        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            License: {selectedLicense?.key}
          </Typography>

          <TextField
            fullWidth
            type="number"
            label="Number of tokens"
            value={tokensToAdd}
            onChange={(e) => setTokensToAdd(Number(e.target.value))}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenAddModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleConfirmAddTokens}>
            Add
          </Button>
        </DialogActions>
      </Dialog>
      
      <Dialog
        open={openLogsModal}
        onClose={() => setOpenLogsModal(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Consumption History for {selectedLicense?.key}</DialogTitle>

        <DialogContent>
          {logs.length === 0 ? (
            <Typography>No logs found</Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell><strong>Timestamp</strong></TableCell>
                  <TableCell><strong>Action</strong></TableCell>
                  <TableCell align="right"><strong>Cost (tokens)</strong></TableCell>
                  <TableCell><strong>Context / ID</strong></TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {logs.map((log, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      {new Date(log.timestamp).toLocaleString()}
                    </TableCell>

                    <TableCell>{log.action}</TableCell>

                    <TableCell align="right" sx={{ color: '#f5c542', fontWeight: 600 }}>
                      {log.tokens.toLocaleString()}
                    </TableCell>

                    <TableCell>{selectedLicense?.id ?? '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenLogsModal(false)}>Close</Button>
        </DialogActions>
      </Dialog>


    </DashboardContent>
  );
}
