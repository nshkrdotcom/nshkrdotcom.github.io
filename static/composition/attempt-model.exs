# Illustrative pure reducer for one already admitted, dedicated attempt.
# All facts here are trusted fixture inputs. No I/O or authentication in the reducer.
defmodule Composition.Attempt do
  defstruct id: :a,
            resource: nil,
            epoch: 1,
            possible: false,
            decision: :open,
            terminal: nil,
            clean: false,
            dispute: false

  def submit(index, scope, key, body, effect) do
    case Map.fetch(index, {scope, key}) do
      :error -> {:accepted, effect, Map.put(index, {scope, key}, {body, effect})}
      {:ok, {^body, old}} -> {:duplicate, old, index}
      {:ok, _} -> {:conflict, nil, index}
    end
  end

  # A real shell must durably win the conditional transition before sending.
  def step(%{epoch: e} = s, {:takeover, next}) when is_integer(next) and next > e,
    do: {%{s | epoch: next}, []}

  def step(%{resource: nil, id: id} = s, {:acquired, id, {_, gen} = r})
      when is_integer(gen) and gen > 0 do
    {%{s | resource: r}, if(s.decision == :open, do: [], else: [{:dispose, r}])}
  end

  def step(%{epoch: e, decision: :open, possible: false, resource: r} = s, {:arm, e})
      when not is_nil(r), do: {%{s | possible: true}, [{:send_once, s.id, r}]}

  def step(%{epoch: e, decision: :open} = s, {:stop, e, why})
      when why in [:cancelled, :timed_out] do
    {%{s | decision: why}, if(s.resource, do: [{:dispose, s.resource}], else: [])}
  end

  def step(%{possible: true, id: id, resource: r} = s, {:result, id, r, :guest, v})
      when v in [:ok, :error] do
    cond do
      s.terminal == v ->
        {s, []}

      s.terminal != nil ->
        {%{s | dispute: true}, []}

      true ->
        decision = if s.decision == :open, do: :completed, else: s.decision
        {%{s | decision: decision, terminal: v}, []}
    end
  end

  def step(%{resource: r, id: id, decision: d} = s, {:retired, id, r, :guardian})
      when not is_nil(r) and d != :open, do: {%{s | clean: true}, []}

  # An unmatched observation discharges nothing. A product must retain or reject
  # it explicitly and reconcile out-of-order observations from a durable inbox.
  def step(s, _), do: {s, []}

  def knowledge(%{dispute: true}), do: :disputed
  def knowledge(%{terminal: t}) when not is_nil(t), do: :completed
  def knowledge(%{decision: :open}), do: :pending
  def knowledge(%{possible: false}), do: :rejected
  def knowledge(_), do: :unknown

  def release_capacity?(s), do: s.clean and not s.dispute and s.decision != :open
end

ExUnit.start(seed: 0)

defmodule Composition.Review do
  use ExUnit.Case
  alias Composition.Attempt, as: A
  @r {:worker, 4}
  @acquire {:acquired, :a, @r}
  @arm {:arm, 1}
  @cancel {:stop, 1, :cancelled}
  @timeout {:stop, 1, :timed_out}
  @result {:result, :a, @r, :guest, :ok}
  @clean {:retired, :a, @r, :guardian}

  defp run(events, initial \\ %A{}) do
    Enum.reduce(events, {initial, []}, fn ev, {s, intents} ->
      {next, effects} = A.step(s, ev)
      if s.decision != :open, do: assert(next.decision == s.decision)
      if s.possible, do: assert(next.possible)
      if A.release_capacity?(next), do: assert(next.clean and next.resource == @r)

      for {:send_once, _, _} <- effects do
        assert s.decision == :open and not s.possible and s.resource == @r
      end

      {next, intents ++ effects}
    end)
  end

  test "deduplication binds body and tenant in one namespace" do
    {:accepted, 1, db} = A.submit(%{}, :east, 9, :p, 1)
    assert {:duplicate, 1, ^db} = A.submit(db, :east, 9, :p, 2)
    assert {:conflict, nil, ^db} = A.submit(db, :east, 9, :q, 3)
    assert {:accepted, 4, _} = A.submit(db, :west, 9, :q, 4)
  end

  test "late acquisition after stop creates disposal, never dispatch" do
    {s, intents} = run([@cancel, @acquire, @arm, @acquire])
    assert intents == [{:dispose, @r}]
    assert A.knowledge(s) == :rejected
    refute A.release_capacity?(s)
  end

  test "lost ACK plus restart cannot arm a second time" do
    {saved, [_]} = run([@acquire, @arm])
    {s, _} = run([{:takeover, 2}, @cancel, @arm, {:arm, 2}], saved)
    assert s.decision == :open
    {final, intents} = run([{:stop, 2, :timed_out}, @clean], s)
    assert intents == [{:dispose, @r}]
    assert A.knowledge(final) == :unknown
    assert A.release_capacity?(final)
  end

  test "late result improves knowledge, leaves receipt snapshot unchanged" do
    {prior, _} = run([@acquire, @arm, @timeout])
    {s, []} = run([@result, @result], prior)
    assert A.knowledge(prior) == :unknown
    assert s.decision == :timed_out and A.knowledge(s) == :completed
    refute A.release_capacity?(s)
  end

  test "wrong witness, generation, attempt and transport close cannot release" do
    {s, _} =
      run([
        @acquire,
        @arm,
        @cancel,
        :transport_closed,
        {:retired, :b, @r, :guardian},
        {:retired, :a, @r, :caller},
        {:retired, :a, {:worker, 3}, :guardian}
      ])

    refute A.release_capacity?(s)
    {done, []} = run([{:takeover, 2}, @clean], s)
    assert A.release_capacity?(done)
  end

  test "a foreign error is a terminal, conflicting results require review" do
    {s, _} = run([@acquire, @arm, {:result, :a, @r, :guest, :error}])
    assert s.terminal == :error and A.knowledge(s) == :completed
    {bad, _} = run([@result, @clean], s)
    assert A.knowledge(bad) == :disputed
    refute A.release_capacity?(bad)
  end

  defp permutations([]), do: [[]]

  defp permutations(xs),
    do: for(x <- xs, tail <- permutations(List.delete(xs, x)), do: [x | tail])

  test "5,040 event orders preserve first decision and at most one send intent" do
    histories = permutations([@acquire, @arm, @cancel, @timeout, @result, @clean, {:takeover, 2}])
    assert length(histories) == 5040

    for h <- histories do
      {s, intents} = run(h ++ h ++ [{:arm, 2}, {:arm, 2}])
      assert Enum.count(intents, &match?({:send_once, _, _}, &1)) <= 1
      if A.knowledge(s) == :rejected, do: refute(s.possible)
    end
  end
end
