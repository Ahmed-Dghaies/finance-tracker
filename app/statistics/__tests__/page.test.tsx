import { render, screen, waitFor, within } from "@testing-library/react";

import useExpenses from "@/hooks/use-expenses";
import useIncomes from "@/hooks/use-incomes";

import StatisticsPage from "../page";

jest.mock("@/hooks/use-expenses");
jest.mock("@/hooks/use-incomes");
jest.mock("@/components/navigation", () => ({
  Navigation: () => <nav data-testid="navigation">Navigation</nav>,
}));
jest.mock("@/components/auth-guard", () => ({
  AuthGuard: ({ children }: { children: unknown }) => <>{children}</>,
}));
jest.mock("@/components/dashboard/ExpensesChart", () => ({
  __esModule: true,
  default: () => <div data-testid="expenses-chart">Chart</div>,
}));

describe("StatisticsPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useExpenses).mockReturnValue({
      state: {
        isLoading: false,
        allExpenses: [
          {
            id: "1",
            amount: 100,
            currency: "EUR",
            category: "Food",
            type: "necessary",
            date: "01/01/2024",
          },
        ],
        allExpensesCategoryRanking: [{ category: "Food", amount: 100 }],
      },
    } as any);
    jest.mocked(useIncomes).mockReturnValue({
      state: {
        isLoading: false,
        allIncome: [
          {
            id: "1",
            amount: 3000,
            currency: "EUR",
            category: "fixed",
            date: "01/01/2024",
          },
        ],
      },
    } as any);
  });

  it("shows loading state", () => {
    jest.mocked(useExpenses).mockReturnValue({
      state: { isLoading: true, allExpenses: [], allExpensesCategoryRanking: [] },
    } as any);
    jest.mocked(useIncomes).mockReturnValue({
      state: { isLoading: true, allIncome: [] },
    } as any);

    render(<StatisticsPage />);
    expect(screen.getByText(/loading statistics/i)).toBeInTheDocument();
  });

  it("displays key metrics cards", async () => {
    render(<StatisticsPage />);

    await waitFor(() => {
      expect(screen.getByText("Best Income Month")).toBeInTheDocument();
      expect(screen.getByText("Best Savings Month")).toBeInTheDocument();
      expect(screen.getByText("Highest Expense Month")).toBeInTheDocument();
      expect(screen.getByText("Average Monthly Savings")).toBeInTheDocument();
    });
  });

  it("displays average metrics", async () => {
    render(<StatisticsPage />);

    await waitFor(() => {
      expect(screen.getByText("Average Income")).toBeInTheDocument();
      expect(screen.getByText("Average Expenses")).toBeInTheDocument();
      expect(screen.getByText("Necessary vs Pleasure")).toBeInTheDocument();
    });
  });

  it("renders trend charts", async () => {
    render(<StatisticsPage />);

    await waitFor(() => {
      expect(screen.getByText("Income & Expenses Trend")).toBeInTheDocument();
      expect(screen.getByText("Savings Trend")).toBeInTheDocument();
    });
  });

  it("shows yearly summaries from 2026 through the current year", () => {
    const currentYear = new Date().getFullYear();
    jest.mocked(useExpenses).mockReturnValue({
      state: {
        isLoading: false,
        allExpenses: [
          {
            id: "1",
            amount: 200,
            currency: "EUR",
            category: "Rent",
            type: "necessary",
            date: "01/01/2026",
          },
          {
            id: "2",
            amount: 100,
            currency: "EUR",
            category: "Food",
            type: "pleasure",
            date: "01/02/2026",
          },
          {
            id: "3",
            amount: 50,
            currency: "EUR",
            category: "Transport",
            type: "necessary",
            date: "01/03/2026",
          },
        ],
        allExpensesCategoryRanking: [],
      },
    } as any);
    jest.mocked(useIncomes).mockReturnValue({
      state: {
        isLoading: false,
        allIncome: [
          { id: "1", amount: 1000, currency: "EUR", category: "fixed", date: "01/01/2026" },
        ],
      },
    } as any);

    render(<StatisticsPage />);

    expect(screen.getByText("Yearly Summary")).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(currentYear - 2026 + 2);
    expect(screen.getByRole("row", { name: new RegExp(String(currentYear)) })).toBeInTheDocument();

    const year2026Row = screen.getByRole("row", { name: /2026/ });
    expect(within(year2026Row).getByRole("cell", { name: "€1,000.00" })).toBeInTheDocument();
    expect(within(year2026Row).getByRole("cell", { name: "€350.00" })).toBeInTheDocument();
    expect(within(year2026Row).getByRole("cell", { name: "65.0%" })).toBeInTheDocument();
    expect(within(year2026Row).getByRole("cell", { name: "28.6% / 71.4%" })).toBeInTheDocument();
    expect(
      within(year2026Row).getByText("Rent (€200.00) · Food (€100.00) · Transport (€50.00)"),
    ).toBeInTheDocument();
  });

  it("shows empty state when no data", () => {
    jest.mocked(useExpenses).mockReturnValue({
      state: { isLoading: false, allExpenses: [], allExpensesCategoryRanking: [] },
    } as any);
    jest.mocked(useIncomes).mockReturnValue({
      state: { isLoading: false, allIncome: [] },
    } as any);

    render(<StatisticsPage />);
    expect(screen.getByText(/no data available yet/i)).toBeInTheDocument();
  });
});
