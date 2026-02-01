import { Component, OnInit, signal } from '@angular/core';
import Papa from 'papaparse';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('TerraformingMondays');

  csvData: any[] = [];
  filteredData: any[] = [];
  
  games: string[] = [];
  menus: string[] = [];
  numberOfPlayers: string[] = [];

  selectedGame: string = 'All';
  selectedMenu: string = 'All';
  selectedNumberOfPlayers: string = 'All';

  // Ag-Grid
  columnDefs: any[] = [];
  defaultColDef: any = {
    flex: 1,
    minWidth: 100,
    resizable: true,
  };

  ngOnInit() {
    this.loadCsvData();
  }

  loadCsvData() {
    fetch('assets/data.csv')
      .then(response => response.text())
      .then(csvText => {
        Papa.parse(csvText, {
          header: true,
          dynamicTyping: true,
          complete: (result) => {
            this.csvData = result.data;
            this.populateDropdowns();
            this.filterData();
            this.setupAgGridColumns();
          }
        });
      });
  }

  populateDropdowns() {
    this.games = ['All', ...new Set(this.csvData.map(row => row.game))];
    this.menus = ['All', ...new Set(this.csvData.map(row => row.menu))];
    this.numberOfPlayers = ['All', ...new Set(this.csvData.map(row => String(row['number of players'])))];
  }

  filterData() {
    this.filteredData = this.csvData.filter(row => {
      const gameMatch = this.selectedGame === 'All' || row.game === this.selectedGame;
      const menuMatch = this.selectedMenu === 'All' || row.menu === this.selectedMenu;
      const playersMatch = this.selectedNumberOfPlayers === 'All' || String(row['number of players']) === this.selectedNumberOfPlayers;
      return gameMatch && menuMatch && playersMatch;
    });
  }

  setupAgGridColumns() {
    if (this.csvData.length > 0) {
      const firstRow = this.csvData[0];
      this.columnDefs = Object.keys(firstRow).map(key => ({
        field: key,
        sortable: true,
        filter: true,
      }));
    }
  }

  onGameChange(event: Event) {
    this.selectedGame = (event.target as HTMLSelectElement).value;
    this.filterData();
  }

  onMenuChange(event: Event) {
    this.selectedMenu = (event.target as HTMLSelectElement).value;
    this.filterData();
  }

  onNumberOfPlayersChange(event: Event) {
    this.selectedNumberOfPlayers = (event.target as HTMLSelectElement).value;
    this.filterData();
  }
}