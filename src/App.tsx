import React, { useState, useEffect } from 'react';
import './App.css';
import Button from '@mui/material/Button'
import { Stack, Typography, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Menu, MenuItem, Box, CssBaseline, IconButton } from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import UndoIcon from '@mui/icons-material/Undo';
import RedoIcon from '@mui/icons-material/Redo';
import layoutImage from './SnookerLayout.gif';

function PlayerRow(props: { playerName: string; score: number; onScoreChange: (newScore: number) => void; onLongPress: () => void }) {
  var [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const ballMenuOpen = Boolean(anchorEl);

  const snookerBalls = [
    { name: 'Red', points: 1, color: '#FF0000' },
    { name: 'Yellow', points: 2, color: '#FFFF00' },
    { name: 'Green', points: 3, color: '#00AA00' },
    { name: 'Brown', points: 4, color: '#8B4513' },
    { name: 'Blue', points: 5, color: '#0000FF' },
    { name: 'Pink', points: 6, color: '#FFC0CB' },
    { name: 'Black', points: 7, color: '#000000' },
  ];

  const handleBallMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleBallMenuClose = () => {
    setAnchorEl(null);
  };

  const handleBallSelect = (points: number) => {
    props.onScoreChange(props.score + points);
    handleBallMenuClose();
  };

  return (
    <Stack className='playerRow' direction="row" spacing={2}>
      <Typography
        variant="h5"
        flex={1}
        textAlign="start"
        onClick={() => props.onLongPress()}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') props.onLongPress(); }}
        tabIndex={0}
        role="button"
        sx={{ cursor: 'pointer', userSelect: 'none' }}
      >
        {props.playerName}
      </Typography>
      
      {/* Subtract button */}
      <Button variant='contained' onClick={() => props.onScoreChange(Math.max(props.score - 1, 0))}>-</Button>
      <Typography variant="h5" flex={0} textAlign="center" minWidth="2rem">
        {props.score}
      </Typography>
      <Button variant='contained' onClick={() => props.onScoreChange(props.score + 1)}>+</Button>
      <Button variant='contained' onClick={handleBallMenuClick}>Ball</Button>
      <Menu anchorEl={anchorEl} open={ballMenuOpen} onClose={handleBallMenuClose}>
        {snookerBalls.map((ball) => (
          <MenuItem key={ball.name} onClick={() => handleBallSelect(ball.points)}>
            <Box
              sx={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                backgroundColor: ball.color,
                marginRight: 1,
                border: ball.color === '#FFFF00' ? '1px solid #333' : 'none',
              }}
            />
            {ball.name} ({ball.points})
          </MenuItem>
        ))}
      </Menu>
    </Stack>
  )
}

interface Player {
  name: string;
  score: number;
}

function App() {
  const [players, setPlayers] = useState<Player[]>(() => {
    const savedPlayers = localStorage.getItem('snookerPlayers');
    if (savedPlayers) {
      try {
        return JSON.parse(savedPlayers);
      } catch (error) {
        console.error('Failed to load players from localStorage:', error);
        return [];
      }
    }
    return [];
  });

  // history stack for undo
  const [history, setHistory] = useState<Player[][]>([]);
  const [future, setFuture] = useState<Player[][]>([]);

  const pushHistory = (prev: Player[]) => {
    const copy = prev.map(p => ({ ...p }));
    setHistory(h => [...h, copy]);
  };

  const updatePlayers = (newPlayers: Player[]) => {
    pushHistory(players);
    setPlayers(newPlayers);
    setFuture([]); // clear redo stack on new action
  };

  const handleUndo = () => {
    setHistory(h => {
      if (h.length === 0) return h;
      const last = h[h.length - 1];
      setFuture(f => [...f, players.map(p => ({ ...p }))]);
      setPlayers(last);
      return h.slice(0, -1);
    });
  };

  const handleRedo = () => {
    setFuture(f => {
      if (f.length === 0) return f;
      const next = f[f.length - 1];
      setHistory(h => [...h, players.map(p => ({ ...p }))]);
      setPlayers(next);
      return f.slice(0, -1);
    });
  };

  const [openDialog, setOpenDialog] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [playerToDelete, setPlayerToDelete] = useState<number | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);

  // Save players to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('snookerPlayers', JSON.stringify(players));
  }, [players]);

  const darkTheme = createTheme({
    palette: {
      mode: 'dark',
    },
  });

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setPlayerName('');
  };

  const handleAddPlayer = () => {
    if (playerName.trim() !== '') {
      updatePlayers([...players, { name: playerName, score: 0 }]);
      handleCloseDialog();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddPlayer();
    }
  };

  const handlePlayerLongPress = (index: number) => {
    setPlayerToDelete(index);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (playerToDelete !== null) {
      updatePlayers(players.filter((_, index) => index !== playerToDelete));
      setDeleteDialogOpen(false);
      setPlayerToDelete(null);
    }
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setPlayerToDelete(null);
  };

  const handleOpenResetDialog = () => {
    setResetDialogOpen(true);
  };

  const handleCloseResetDialog = () => {
    setResetDialogOpen(false);
  };

  const handleScoreChange = (index: number, newScore: number) => {
    const updatedPlayers = players.map((p, i) =>
      i === index ? { ...p, score: newScore } : p
    );
    updatePlayers(updatedPlayers);
  };

  const handleResetScores = () => {
    const updatedPlayers = players.map(player => ({ ...player, score: 0 }));
    updatePlayers(updatedPlayers);
    handleCloseResetDialog();
  };

  const handleRemoveAllPlayers = () => {
    updatePlayers([]);
    handleCloseResetDialog();
  };

  const handleOpenHelp = () => {
    setHelpDialogOpen(true);
  };

  const handleCloseHelp = () => {
    setHelpDialogOpen(false);
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
        <div className="App">
        <title>Snooker Track</title>
        <header className="App-header">
          <Box sx={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2
          }}>
            <Typography variant="h5" component="div">
              Snooker Track
            </Typography>
            <IconButton size="medium" sx={{ color: 'inherit', fontSize: '1.8rem' }} onClick={handleOpenHelp}>
              <HelpOutlineIcon fontSize="inherit" />
            </IconButton>
          </Box>
        </header>
        <main className='mainContent'>
          <Stack direction="column" spacing={2}>
            {players.map((player, index) => (
              <PlayerRow key={index} playerName={player.name} score={player.score} onScoreChange={(newScore) => handleScoreChange(index, newScore)} onLongPress={() => handlePlayerLongPress(index)} />
            ))}
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 1 }}>
              <Button
                variant="contained"
                size="medium"
                startIcon={<UndoIcon />}
                onClick={handleUndo}
                disabled={history.length === 0}
              >
                Undo
              </Button>
              <Button
                variant="contained"
                size="medium"
                startIcon={<RedoIcon />}
                onClick={handleRedo}
                disabled={future.length === 0}
              >
                Redo
              </Button>
            </Box>
            <Stack direction="row" spacing={3} justifyContent='center' padding={2} flex={1}>
              <Button variant="contained" className="toolButton" onClick={handleOpenDialog}>Add Player</Button>
              <Button variant="contained" className="toolButton" color='error' onClick={handleOpenResetDialog}>Reset Game</Button>
            </Stack>
          </Stack>
        </main>

        <Dialog open={openDialog} onClose={handleCloseDialog}>
          <DialogTitle>Add New Player</DialogTitle>
          <DialogContent sx={{ pt: 2 }}>
            <TextField
              autoFocus
              margin="dense"
              label="Player Name"
              fullWidth
              variant="outlined"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onKeyPress={handleKeyPress}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button onClick={handleAddPlayer} variant="contained">Add</Button>
          </DialogActions>
        </Dialog>

        <Dialog open={deleteDialogOpen} onClose={handleCloseDeleteDialog}>
          <DialogTitle>Delete Player?</DialogTitle>
          <DialogContent>
            Are you sure you want to delete {playerToDelete !== null && players[playerToDelete]?.name}?
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDeleteDialog}>Cancel</Button>
            <Button onClick={handleConfirmDelete} variant="contained" color="error">Delete</Button>
          </DialogActions>
        </Dialog>

        <Dialog open={resetDialogOpen} onClose={handleCloseResetDialog}>
          <DialogTitle>Reset Game</DialogTitle>
          <DialogContent>
            <Typography>What would you like to do?</Typography>
          </DialogContent>
          <DialogActions sx={{ flexDirection: 'column', alignItems: 'stretch', gap: 1, py: 1 }}>
            <Button onClick={handleResetScores} variant="contained" fullWidth sx={{marginLeft: "0 !important"}}>Reset All Scores</Button>
            <Button onClick={handleRemoveAllPlayers} variant="contained" fullWidth sx={{marginLeft: "0 !important"}} color="error">Remove All Players</Button>
            <Button onClick={handleCloseResetDialog} fullWidth sx={{marginLeft: "0 !important"}}>Cancel</Button>
          </DialogActions>
        </Dialog>

        <Dialog open={helpDialogOpen} onClose={handleCloseHelp} maxWidth="sm" fullWidth>
          <DialogTitle>How to use Snooker Track</DialogTitle>
          <DialogContent>
            <Typography gutterBottom>
              This application lets you keep score for a snooker game. Add players, tap their names to adjust scores, or use the ball button to add points for potting specific balls. Tap a player name to remove them or reset the game using the toolbar buttons.
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
              <img
                src={layoutImage}
                alt="Correct snooker starting layout"
                style={{ maxWidth: '100%', height: 'auto' }}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseHelp}>Close</Button>
          </DialogActions>
        </Dialog>
      </div>
    </ThemeProvider>
  );
}

export default App;
